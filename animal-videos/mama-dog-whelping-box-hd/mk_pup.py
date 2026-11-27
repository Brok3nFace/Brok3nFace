s=open('cat5.html').read()
s=s[:s.index('// ---------- CAT ----------')]
for a,b in [("i%2?'#efd5b6':'#e8c9a7'","i%2?'#dcecf1':'#d0e4eb'"),("rgba(214,160,120,.55)","rgba(140,185,205,.5)"),("planks('#c98f86','#a46f66',10,true)","planks('#a7c9b0','#88ad94',10,true)"),("toon('#efd3b5'),2.6","toon('#d3e6ec'),2.6")]:
    assert a in s,a;s=s.replace(a,b)
open('pup.html','w').write(s+open('pup_body.js').read()+'</script></body></html>\n')
