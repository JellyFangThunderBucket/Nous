"""Deterministic, dependency-free Xcode project generator; project is checked in."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
objects = {}
ids = {}
def ident(name):
    if name not in ids:
        ids[name] = f'{len(ids)+1:024X}'
    return ids[name]
def add(keyname, isa, **fields):
    key = ident(keyname)
    objects[key] = {'isa': isa, **fields}
    return key
def ref(name, path, filetype, **fields):
    return add(name, 'PBXFileReference', path=path, lastKnownFileType=filetype, sourceTree='<group>', **fields)
def build(name, fileref, **fields):
    return add(name, 'PBXBuildFile', fileRef=fileref, **fields)
def group(keyname, children, **fields):
    return add(keyname, 'PBXGroup', children=children, sourceTree='<group>', **fields)

appswift=ref('app.swift','NousApp.swift','sourcecode.swift')
appinfo=ref('app.info','Info.plist','text.plist.xml')
assets=ref('assets','Assets.xcassets','folder.assetcatalog')
extswift=ref('extension.swift','SafariWebExtensionHandler.swift','sourcecode.swift')
extinfo=ref('extension.info','Info.plist','text.plist.xml')
privacy=ref('privacy','PrivacyInfo.xcprivacy','text.xml')
resources=[]
for filename, kind in [('manifest.json','text.json'),('launcher.html','text.html'),('launcher.css','text.css'),('launcher.js','sourcecode.javascript'),('nous.js','sourcecode.javascript'),('background.js','sourcecode.javascript'),('workbench.html','text.html'),('workbench-frame.js','sourcecode.javascript'),('workbench-frame.css','text.css'),('workbench-worker.js','sourcecode.javascript'),('page-evidence.js','sourcecode.javascript'),('source.json','text.json'),('THIRD_PARTY_NOTICES.txt','text'),('icons','folder')]:
    resources.append(ref('resource.'+filename,filename,kind))
safari=add('SafariServices','PBXFileReference',path='System/Library/Frameworks/SafariServices.framework',lastKnownFileType='wrapper.framework',sourceTree='SDKROOT')
app_product=add('app.product','PBXFileReference',path='Nous.app',explicitFileType='wrapper.application',includeInIndex='0',sourceTree='BUILT_PRODUCTS_DIR')
ext_product=add('extension.product','PBXFileReference',path='NousSafariExtension.appex',explicitFileType='wrapper.app-extension',includeInIndex='0',sourceTree='BUILT_PRODUCTS_DIR')
app_group=group('App',[appswift,appinfo,assets],path='App')
res_group=group('Resources',resources,path='Resources')
ext_group=group('Extension',[extswift,extinfo,res_group],path='Extension')
shared_group=group('Shared',[privacy],path='Shared')
framework_group=group('Frameworks',[safari],name='Frameworks')
products_group=group('Products',[app_product,ext_product],name='Products')
main_group=group('main',[app_group,ext_group,shared_group,framework_group,products_group])
app_sources=add('app.sources','PBXSourcesBuildPhase',buildActionMask='2147483647',files=[build('app.swift.build',appswift)],runOnlyForDeploymentPostprocessing='0')
ext_sources=add('extension.sources','PBXSourcesBuildPhase',buildActionMask='2147483647',files=[build('extension.swift.build',extswift)],runOnlyForDeploymentPostprocessing='0')
app_resources=add('app.resources','PBXResourcesBuildPhase',buildActionMask='2147483647',files=[build('assets.build',assets),build('app.privacy.build',privacy)],runOnlyForDeploymentPostprocessing='0')
ext_resources=add('extension.resources','PBXResourcesBuildPhase',buildActionMask='2147483647',files=[build('extension.resource.'+str(i),r) for i,r in enumerate(resources)]+[build('extension.privacy.build',privacy)],runOnlyForDeploymentPostprocessing='0')
app_frameworks=add('app.frameworks','PBXFrameworksBuildPhase',buildActionMask='2147483647',files=[],runOnlyForDeploymentPostprocessing='0')
ext_frameworks=add('extension.frameworks','PBXFrameworksBuildPhase',buildActionMask='2147483647',files=[build('safari.build',safari)],runOnlyForDeploymentPostprocessing='0')
embed=add('embed','PBXCopyFilesBuildPhase',buildActionMask='2147483647',dstPath='',dstSubfolderSpec='13',files=[build('embed.build',ext_product,settings={'ATTRIBUTES':['CodeSignOnCopy','RemoveHeadersOnCopy']})],name='Embed App Extensions',runOnlyForDeploymentPostprocessing='0')
proxy=add('extension.proxy','PBXContainerItemProxy',containerPortal=ident('project'),proxyType='1',remoteGlobalIDString=ident('extension.target'),remoteInfo='NousSafariExtension')
dependency=add('extension.dependency','PBXTargetDependency',target=ident('extension.target'),targetProxy=proxy)

common={'CLANG_ENABLE_MODULES':'YES','CLANG_ENABLE_OBJC_ARC':'YES','SWIFT_VERSION':'5.0','IPHONEOS_DEPLOYMENT_TARGET':'15.4','SDKROOT':'iphoneos','NOUS_BUNDLE_IDENTIFIER':'com.jellyfangthunderbucket.nous','ENABLE_USER_SCRIPT_SANDBOXING':'YES'}
app_settings={'PRODUCT_NAME':'$(TARGET_NAME)','PRODUCT_BUNDLE_IDENTIFIER':'$(NOUS_BUNDLE_IDENTIFIER)','INFOPLIST_FILE':'App/Info.plist','GENERATE_INFOPLIST_FILE':'NO','ASSETCATALOG_COMPILER_APPICON_NAME':'AppIcon','TARGETED_DEVICE_FAMILY':'1,2','SUPPORTED_PLATFORMS':'iphoneos iphonesimulator','SUPPORTS_MACCATALYST':'NO','SUPPORTS_MAC_DESIGNED_FOR_IPHONE_IPAD':'NO','LD_RUNPATH_SEARCH_PATHS':'$(inherited) @executable_path/Frameworks','CODE_SIGN_STYLE':'Automatic','DEVELOPMENT_TEAM':'','ALWAYS_EMBED_SWIFT_STANDARD_LIBRARIES':'YES'}
ext_settings={'PRODUCT_NAME':'$(TARGET_NAME)','PRODUCT_BUNDLE_IDENTIFIER':'$(NOUS_BUNDLE_IDENTIFIER).SafariExtension','INFOPLIST_FILE':'Extension/Info.plist','GENERATE_INFOPLIST_FILE':'NO','APPLICATION_EXTENSION_API_ONLY':'YES','SKIP_INSTALL':'YES','TARGETED_DEVICE_FAMILY':'1,2','SUPPORTED_PLATFORMS':'iphoneos iphonesimulator','SUPPORTS_MACCATALYST':'NO','LD_RUNPATH_SEARCH_PATHS':'$(inherited) @executable_path/Frameworks @executable_path/../../Frameworks','CODE_SIGN_STYLE':'Automatic','DEVELOPMENT_TEAM':'','ALWAYS_EMBED_SWIFT_STANDARD_LIBRARIES':'NO'}
def configurations(name, settings):
    refs=[]
    for config in ['Debug','Release']:
        buildsettings=dict(settings)
        if name=='project':
            buildsettings.update({'SWIFT_OPTIMIZATION_LEVEL':'-Onone' if config=='Debug' else '-O','DEBUG_INFORMATION_FORMAT':'dwarf' if config=='Debug' else 'dwarf-with-dsym','ONLY_ACTIVE_ARCH':'YES' if config=='Debug' else 'NO'})
            if config=='Debug': buildsettings['SWIFT_ACTIVE_COMPILATION_CONDITIONS']='DEBUG $(inherited)'
            else: buildsettings['SWIFT_COMPILATION_MODE']='wholemodule'
        refs.append(add(name+'.'+config,'XCBuildConfiguration',buildSettings=buildsettings,name=config))
    return add(name+'.configurations','XCConfigurationList',buildConfigurations=refs,defaultConfigurationIsVisible='0',defaultConfigurationName='Release')
project_configs=configurations('project',common)
app_configs=configurations('app',app_settings)
ext_configs=configurations('extension',ext_settings)
app_target=add('app.target','PBXNativeTarget',buildConfigurationList=app_configs,buildPhases=[app_sources,app_frameworks,app_resources,embed],buildRules=[],dependencies=[dependency],name='Nous',productName='Nous',productReference=app_product,productType='com.apple.product-type.application')
ext_target=add('extension.target','PBXNativeTarget',buildConfigurationList=ext_configs,buildPhases=[ext_sources,ext_frameworks,ext_resources],buildRules=[],dependencies=[],name='NousSafariExtension',productName='NousSafariExtension',productReference=ext_product,productType='com.apple.product-type.app-extension')
project=add('project','PBXProject',attributes={'BuildIndependentTargetsInParallel':'YES','LastUpgradeCheck':'1630','TargetAttributes':{app_target:{'CreatedOnToolsVersion':'16.3','ProvisioningStyle':'Automatic'},ext_target:{'CreatedOnToolsVersion':'16.3','ProvisioningStyle':'Automatic'}}},buildConfigurationList=project_configs,compatibilityVersion='Xcode 14.0',developmentRegion='en',hasScannedForEncodings='0',knownRegions=['en','Base'],mainGroup=main_group,productRefGroup=products_group,projectDirPath='',projectRoot='',targets=[app_target,ext_target])

def encode(value, depth=0):
    pad='\t'*depth
    if isinstance(value,dict):return '{\n'+''.join(pad+'\t'+json.dumps(k)+' = '+encode(v,depth+1)+';\n' for k,v in value.items())+pad+'}'
    if isinstance(value,list):return '(\n'+''.join(pad+'\t'+encode(v,depth+1)+',\n' for v in value)+pad+')'
    return json.dumps(str(value))
content='// !$*UTF8*$!\n'+encode({'archiveVersion':'1','classes':{},'objectVersion':'56','objects':objects,'rootObject':project})+'\n'
scheme=f'''<?xml version="1.0" encoding="UTF-8"?>
<Scheme LastUpgradeVersion="1630" version="1.3">
 <BuildAction parallelizeBuildables="YES" buildImplicitDependencies="YES"><BuildActionEntries><BuildActionEntry buildForTesting="YES" buildForRunning="YES" buildForProfiling="YES" buildForArchiving="YES" buildForAnalyzing="YES"><BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{app_target}" BuildableName="Nous.app" BlueprintName="Nous" ReferencedContainer="container:Nous.xcodeproj"/></BuildActionEntry></BuildActionEntries></BuildAction>
 <TestAction buildConfiguration="Debug" selectedDebuggerIdentifier="Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier="Xcode.IDEFoundation.Launcher.LLDB" shouldUseLaunchSchemeArgsEnv="YES"/>
 <LaunchAction buildConfiguration="Debug" selectedDebuggerIdentifier="Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier="Xcode.IDEFoundation.Launcher.LLDB" launchStyle="0" useCustomWorkingDirectory="NO" ignoresPersistentStateOnLaunch="NO" debugDocumentVersioning="YES" debugServiceExtension="internal" allowLocationSimulation="YES"><BuildableProductRunnable runnableDebuggingMode="0"><BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{app_target}" BuildableName="Nous.app" BlueprintName="Nous" ReferencedContainer="container:Nous.xcodeproj"/></BuildableProductRunnable></LaunchAction>
 <ProfileAction buildConfiguration="Release" shouldUseLaunchSchemeArgsEnv="YES" savedToolIdentifier="" useCustomWorkingDirectory="NO" debugDocumentVersioning="YES"><BuildableProductRunnable runnableDebuggingMode="0"><BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{app_target}" BuildableName="Nous.app" BlueprintName="Nous" ReferencedContainer="container:Nous.xcodeproj"/></BuildableProductRunnable></ProfileAction>
 <AnalyzeAction buildConfiguration="Debug"/><ArchiveAction buildConfiguration="Release" revealArchiveInOrganizer="YES"/>
</Scheme>
'''
parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args()
for file,text in [('Nous.xcodeproj/project.pbxproj',content),('Nous.xcodeproj/xcshareddata/xcschemes/Nous.xcscheme',scheme)]:
    path=ROOT/file
    if args.check:
        if path.read_text()!=text:raise SystemExit('Stale Xcode project: '+file)
    else:path.parent.mkdir(parents=True,exist_ok=True);path.write_text(text)
