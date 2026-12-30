"""Actions summary: show platform validation and publication separately."""
import json
import os


def summary(results, repository, tag):
    lines = ['## Platform readiness', '', '| Platform | Validation | Publication in this run |', '| --- | --- | --- |']
    for platform, build, publish, name in [('ios', 'build', 'release', 'Safari IPA'), ('browsers', 'browsers', 'release-browsers', 'Browser packages'), ('android', 'android', 'release-android', 'Android APKs')]:
        validation = results.get(build, {}).get('result', 'skipped')
        reused = results.get('reuse', {}).get('outputs', {}).get(platform)
        if reused is not None:
            validation = 'verified source build' if reused == 'true' else 'source build not eligible'
        published = results.get(publish, {}).get('result', 'skipped')
        status = '[Ready downloads](https://github.com/'+repository+'/releases/tag/'+tag+')' if published == 'success' else 'Not published ('+published+')'
        lines.append('| '+name+' | '+validation+' | '+status+' |')
    lines.extend(['', 'Each platform publishes only after its own validation. One platform failure does not block another. Previously published files are never overwritten.'])
    return '\n'.join(lines)+'\n'


if __name__ == '__main__':
    value = summary(json.loads(os.environ['RESULTS']), os.environ['GH_REPO'], os.environ['RELEASE_TAG'])
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as stream:
        stream.write(value)
    print(value)
