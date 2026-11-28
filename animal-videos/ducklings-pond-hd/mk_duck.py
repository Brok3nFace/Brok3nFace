s=open('cat5.html').read()
s=s[:s.index('// ---------- ROOM ----------')]
open('duck.html','w').write(s+open('duck_body.js').read()+'</script></body></html>\n')
