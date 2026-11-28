s=open('cat5.html').read()
s=s[:s.index('// ---------- CAT ----------')]
for a,b in [("i%2?'#efd5b6':'#e8c9a7'","i%2?'#d9eef3':'#cde6ee'"),("rgba(214,160,120,.55)","rgba(110,170,200,.45)"),("planks('#c98f86','#a46f66',10,true)","planks('#7fb3c9','#6497ad',10,true)"),("toon('#efd3b5'),2.6","toon('#d3e8ef'),2.6")]:
    assert a in s,a;s=s.replace(a,b)
open('seal.html','w').write(s+open('seal_body.js').read()+'</script></body></html>\n')
