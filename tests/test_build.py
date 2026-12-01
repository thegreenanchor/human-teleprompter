import importlib.util, json, pathlib, subprocess, sys, tempfile, unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('builder',ROOT/'skills/human-teleprompter/scripts/build.py')
builder=importlib.util.module_from_spec(spec);spec.loader.exec_module(builder)
class BuildTests(unittest.TestCase):
 def test_client_excludes_private_cues_and_html_is_escaped(self):
  with tempfile.TemporaryDirectory() as tmp:
   base=pathlib.Path(tmp);out=base/'result'
   builder.make({'speaker':'<script>alert(1)</script>','sections':[{'title':'Hello','paragraphs':[{'cue':'PRIVATE TARGET 999'},'<script>bad()</script>'],'client_copy':'Public copy'}]},base,out)
   client=(out/'index.html').read_text(); guide=(out/'guide.html').read_text()
   self.assertNotIn('PRIVATE TARGET',client);self.assertIn('PRIVATE TARGET',guide)
   self.assertNotIn('<script>alert',client);self.assertIn('&lt;script&gt;',guide)
   self.assertIn('timer.js',guide);self.assertIn('Public copy',client)
 def test_css_injection_and_external_image_paths_rejected(self):
  with tempfile.TemporaryDirectory() as tmp:
   base=pathlib.Path(tmp)
   with self.assertRaises(ValueError):builder.make({'sections':[{'title':'Hi'}],'brand':{'accent':'red;}body{display:none}'}},base,base/'out')
   with self.assertRaises(ValueError):builder.image_uri('../outside.jpg',base)
   with self.assertRaises(ValueError):builder.image_uri('data:image/svg+xml;base64,PHN2Zz4=',base)
 def test_installer_copies_complete_bundle_and_refuses_overwrite(self):
  with tempfile.TemporaryDirectory() as tmp:
   command=[sys.executable,str(ROOT/'install.py'),'agents','--workspace',tmp]
   first=subprocess.run(command,capture_output=True);second=subprocess.run(command,capture_output=True)
   self.assertEqual(first.returncode,0);self.assertNotEqual(second.returncode,0)
   folder=pathlib.Path(tmp)/'.agents/skills/human-teleprompter'
   self.assertTrue((folder/'SKILL.md').exists());self.assertTrue((folder/'assets/timer.js').exists());self.assertTrue((folder/'scripts/build.py').exists())
