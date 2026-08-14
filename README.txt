VELDY exact live mirror

Two modes are included:

1) index.html
   Opens the public VELDY Framer site inside a full-viewport frame.
   This produces the same live visual output because the original page itself is rendered.

2) proxy-server.mjs (recommended if framing is blocked)
   Requires Node.js 18+ and an internet connection.
   Run:
     npm start
   Then open:
     http://localhost:4173

The proxy returns the live public HTML/CSS/JS/resources from:
https://veldy.framer.website/

Important: this is an exact LIVE mirror, not an offline independent copy.
Any future changes made to the public Framer site will also appear here.
