"""Evaluate actual workflow gates under failures; no jobs or releases are mutated."""
import ast
import re
from pathlib import Path
import unittest
import yaml

ROOT = Path(__file__).resolve().parents[1]
FLOW = yaml.safe_load((ROOT/'.github/workflows/ios-safari.yml').read_text())


def expression(text, context):
    text = text.removeprefix('${{').removesuffix('}}').strip()
    text = re.sub(r'!(?!=)', ' not ', text).replace('&&', ' and ').replace('||', ' or ').strip()
    def visit(node):
        if isinstance(node, ast.Constant): return node.value
        if isinstance(node, ast.Name):
            if node.id in ('true', 'false'): return node.id == 'true'
            return context[node.id]
        if isinstance(node, ast.Attribute): return visit(node.value).get(node.attr, '')
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.Not): return not visit(node.operand)
        if isinstance(node, ast.BoolOp): return all(visit(x) for x in node.values) if isinstance(node.op, ast.And) else any(visit(x) for x in node.values)
        if isinstance(node, ast.Compare) and len(node.ops) == 1:
            a, b = visit(node.left), visit(node.comparators[0])
            if isinstance(node.ops[0], ast.Eq): return a == b
            if isinstance(node.ops[0], ast.NotEq): return a != b
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            args = [visit(x) for x in node.args]
            if node.func.id == 'startsWith': return args[0].startswith(args[1])
            if node.func.id == 'cancelled': return context.get('cancelled', False)
            if node.func.id == 'always': return True
        raise ValueError('Unsupported workflow expression: '+ast.dump(node))
    return bool(visit(ast.parse(text, mode='eval').body))


def eligible(job, outcomes=None, reuse=None, verify=False, ref='refs/tags/v2.6.7', cancelled=False):
    outcomes = {**{'build':'success', 'browsers':'success', 'android':'failure', 'reuse':'skipped', 'release_checks':'success'}, **(outcomes or {})}
    needs = {name:{'result':outcomes[name], 'outputs':reuse or {}} for name in FLOW['jobs'][job]['needs']}
    condition = FLOW['jobs'][job]['if']
    if not re.search(r'\b(always|cancelled|success|failure)\(', condition) and any(item['result'] != 'success' for item in needs.values()): return False
    return expression(condition, {'needs':needs, 'inputs':{'release_run_id':'1234' if reuse is not None else '', 'verify_only':verify}, 'github':{'ref':ref}, 'cancelled':cancelled})


class WorkflowTests(unittest.TestCase):
    def test_android_failure_leaves_safari_and_browsers_eligible(self):
        self.assertTrue(eligible('release'))
        self.assertTrue(eligible('release-browsers'))
        self.assertFalse(eligible('release-android'))

    def test_browser_failure_does_not_block_safari_or_verified_android(self):
        status = {'browsers':'failure', 'android':'success'}
        self.assertTrue(eligible('release', status))
        self.assertTrue(eligible('release-android', status))
        self.assertFalse(eligible('release-browsers', status))

    def test_failed_release_checks_block_every_publisher(self):
        for job in ('release', 'release-browsers', 'release-android'):
            self.assertFalse(eligible(job, {'release_checks':'failure'}))
    def test_failed_ios_cannot_publish(self): self.assertFalse(eligible('release', {'build':'failure'}))
    def test_unrequested_branch_build_cannot_publish(self):
        for job in ('release', 'release-browsers', 'release-android'): self.assertFalse(eligible(job, ref='refs/heads/main'))
    def test_cancelled_or_verify_only_never_publishes(self):
        for job in ('release', 'release-browsers', 'release-android'):
            self.assertFalse(eligible(job, verify=True))
            self.assertFalse(eligible(job, cancelled=True))
    def test_reused_failed_overall_run_is_gated_by_each_verified_platform(self):
        outputs = {'ios':'true', 'browsers':'true', 'android':'false'}
        outcomes = {'build':'skipped', 'browsers':'skipped', 'android':'skipped', 'reuse':'success'}
        self.assertTrue(eligible('release', outcomes, outputs, ref='refs/heads/main'))
        self.assertTrue(eligible('release-browsers', outcomes, outputs, ref='refs/heads/main'))
        self.assertFalse(eligible('release-android', outcomes, outputs, ref='refs/heads/main'))
        self.assertFalse(eligible('release', {**outcomes, 'reuse':'failure'}, outputs))
    def test_no_unrelated_platform_dependency_or_clobber(self):
        self.assertEqual(FLOW['jobs']['release']['needs'], ['build', 'reuse', 'release_checks'])
        for lane in ('browsers', 'android'):
            self.assertEqual(FLOW['jobs'][lane]['with']['platform'], lane)
            self.assertEqual(FLOW['jobs']['release-'+lane]['needs'], [lane, 'reuse', 'release_checks'])
        self.assertNotIn('--clobber', (ROOT/'.github/workflows/ios-safari.yml').read_text())
    def test_reusable_workflow_keeps_both_validation_jobs(self):
        flow = yaml.safe_load((ROOT/'.github/workflows/distribution-builds.yml').read_text())
        for lane in ('browsers', 'android'):
            self.assertTrue(expression(flow['jobs'][lane]['if'], {'inputs':{'platform':lane}}))
            self.assertFalse(expression(flow['jobs'][lane]['if'], {'inputs':{'platform':'android' if lane == 'browsers' else 'browsers'}}))
    def test_tag_publication_is_not_cancelled_by_a_new_run(self):
        condition = FLOW['concurrency']['cancel-in-progress']
        self.assertFalse(expression(condition, {'github':{'ref_type':'tag'}, 'inputs':{'release_run_id':'', 'verify_only':False}}))
        self.assertFalse(expression(condition, {'github':{'ref_type':'branch'}, 'inputs':{'release_run_id':'1234', 'verify_only':True}}))


if __name__ == '__main__': unittest.main(verbosity=2)
