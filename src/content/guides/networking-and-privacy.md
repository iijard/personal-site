---

title: Networking and Network Privacy
summary: How data crosses a network, how it is attacked and defended, and what VPNs, Tor, proxies, CDNs and SSH tunnels change about who can see what.
audience: Beginners who want solid networking basics, and anyone choosing a privacy tool.
color: blue
step: 1
order: 1
updated: 2026-12-06
sources:

- title: "RFC 826: Address Resolution Protocol"
  url: https://www.rfc-editor.org/info/rfc826/
- title: "RFC 1035: Domain names"
  url: https://www.rfc-editor.org/info/rfc1035/
- title: "RFC 1918: Private address ranges"
  url: https://www.rfc-editor.org/info/rfc1918/
- title: "RFC 1928: SOCKS version 5"
  url: https://www.rfc-editor.org/info/rfc1928/
- title: "RFC 2131: DHCP"
  url: https://www.rfc-editor.org/info/rfc2131/
- title: "RFC 4033: DNS security introduction"
  url: https://www.rfc-editor.org/info/rfc4033/
- title: "RFC 4193: Unique local IPv6 addresses"
  url: https://www.rfc-editor.org/info/rfc4193/
- title: "RFC 4632: Classless inter-domain routing"
  url: https://www.rfc-editor.org/info/rfc4632/
- title: "RFC 5737: IPv4 addresses reserved for documentation"
  url: https://www.rfc-editor.org/info/rfc5737/
- title: "RFC 6598: Shared address space for carrier-grade NAT"
  url: https://www.rfc-editor.org/info/rfc6598/
- title: "RFC 7858: DNS over TLS"
  url: https://www.rfc-editor.org/info/rfc7858/
- title: "RFC 8446: TLS 1.3"
  url: https://www.rfc-editor.org/info/rfc8446/
- title: "RFC 8484: DNS over HTTPS"
  url: https://www.rfc-editor.org/info/rfc8484/
- title: "RFC 9000: QUIC"
  url: https://www.rfc-editor.org/info/rfc9000/
- title: "IANA: Service names and port numbers"
  url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml
- title: "Nmap reference guide"
  url: https://nmap.org/book/man.html
- title: "Wireshark documentation"
  url: https://www.wireshark.org/docs/
- title: "WireGuard"
  url: https://www.wireguard.com/
- title: "Tor Project support"
  url: https://support.torproject.org/
- title: "I2P documentation"
  url: https://i2p.net/en/docs/
- title: "OpenSSH release notes"
  url: https://www.openssh.com/releasenotes.html
- title: "OpenBSD manual: ssh"
  url: https://man.openbsd.org/ssh
- title: "OpenBSD manual: sshd_config"
  url: https://man.openbsd.org/sshd_config
- title: "MITRE ATT&CK T1046: Network Service Discovery"
  url: https://attack.mitre.org/techniques/T1046/
- title: "MITRE ATT&CK T1557.002: ARP Cache Poisoning"
  url: https://attack.mitre.org/techniques/T1557/002/
- title: "MITRE ATT&CK T1071.004: DNS as an application layer protocol"
  url: https://attack.mitre.org/techniques/T1071/004/
- title: "MITRE ATT&CK T1572: Protocol Tunneling"
  url: https://attack.mitre.org/techniques/T1572/
- title: "MITRE ATT&CK T1090.004: Domain Fronting"
  url: https://attack.mitre.org/techniques/T1090/004/

---

<div class="callout security">
<p><b>Authorisation first.</b> Addresses in the examples are private or documentation ranges, not real systems. Scan, capture and test only networks and systems you own or are authorised to test.</p>
</div>

## How a network works

<div class="def">
<b>Network</b>
<p>A network is devices sending data to each other over shared links, following agreed rules called <b>protocols</b>. The internet is many separate networks that exchange traffic using the TCP/IP family.</p>
</div>

### Layers

Each layer talks to the same layer on the other machine and relies on the one below. The seven-layer OSI model gives the vocabulary; the four-layer TCP/IP model is closer to how things are built.

<div class="tw" tabindex="0" role="region" aria-label="Table: OSI layer, TCP/IP layer, What it does, Examples, Unit of data">

| OSI layer      | TCP/IP layer | What it does                            | Examples                   | Unit of data       |
| -------------- | ------------ | --------------------------------------- | -------------------------- | ------------------ |
| 7 Application  | Application  | The service the user or program wants   | HTTP, DNS, SSH, SMTP       | Data               |
| 6 Presentation | Application  | Encoding, compression, encryption       | TLS, JSON, JPEG            | Data               |
| 5 Session      | Application  | Opens, keeps and closes conversations   | Session tokens, RPC        | Data               |
| 4 Transport    | Transport    | End-to-end delivery between ports       | TCP, UDP, QUIC             | Segment / datagram |
| 3 Network      | Internet     | Addressing and routing between networks | IP, ICMP                   | Packet             |
| 2 Data link    | Link         | Delivery on one local network           | Ethernet, Wi-Fi, ARP       | Frame              |
| 1 Physical     | Link         | Signals on cable, fibre or radio        | Copper, fibre, 5 GHz radio | Bits               |

</div>

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: Seven OSI layers lined up against the four TCP/IP">
<svg class="diagram wide" viewBox="0 0 720 346" role="img" aria-label="Seven OSI layers lined up against the four TCP/IP layers, with the devices and protocols that work at each level.">
<text x="10" y="20" font-size="11.5" class="faint" font-weight="700">OSI model (7 layers)</text><text x="222" y="20" font-size="11.5" class="faint" font-weight="700">TCP/IP model (4 layers)</text><text x="412" y="20" font-size="11.5" class="faint" font-weight="700">What works at this level</text><rect class="fillsurf box" x="10" y="34" width="196" height="40" rx="8"/><text x="24" y="58.5" font-size="13" font-weight="600">7  Application</text><rect class="fillsurf box" x="10" y="78" width="196" height="40" rx="8"/><text x="24" y="102.5" font-size="13" font-weight="600">6  Presentation</text><rect class="fillsurf box" x="10" y="122" width="196" height="40" rx="8"/><text x="24" y="146.5" font-size="13" font-weight="600">5  Session</text><rect class="fillsurf box" x="10" y="166" width="196" height="40" rx="8"/><text x="24" y="190.5" font-size="13" font-weight="600">4  Transport</text><rect class="fillsurf box" x="10" y="210" width="196" height="40" rx="8"/><text x="24" y="234.5" font-size="13" font-weight="600">3  Network</text><rect class="fillsurf box" x="10" y="254" width="196" height="40" rx="8"/><text x="24" y="278.5" font-size="13" font-weight="600">2  Data link</text><rect class="fillsurf box" x="10" y="298" width="196" height="40" rx="8"/><text x="24" y="322.5" font-size="13" font-weight="600">1  Physical</text><rect class="fillacc boxa" x="222" y="34" width="180" height="128" rx="8"/><text x="312" y="102.5" font-size="13.5" class="accent" text-anchor="middle" font-weight="700">Application</text><rect class="fillsurf box" x="412" y="34" width="298" height="128" rx="8"/><text x="424" y="94.5" font-size="12">Protocols: HTTP, DNS, TLS, SSH, SMTP</text><text x="424" y="110.5" font-size="12">Things: browser, web server, proxy, L7 firewall</text><rect class="fillacc boxa" x="222" y="166" width="180" height="40" rx="8"/><text x="312" y="190.5" font-size="13.5" class="accent" text-anchor="middle" font-weight="700">Transport</text><rect class="fillsurf box" x="412" y="166" width="298" height="40" rx="8"/><text x="424" y="182.5" font-size="12">TCP, UDP, QUIC</text><text x="424" y="198.5" font-size="12">Stateful firewall, load balancer</text><rect class="fillacc boxa" x="222" y="210" width="180" height="40" rx="8"/><text x="312" y="234.5" font-size="13.5" class="accent" text-anchor="middle" font-weight="700">Internet</text><rect class="fillsurf box" x="412" y="210" width="298" height="40" rx="8"/><text x="424" y="226.5" font-size="12">IP, ICMP</text><text x="424" y="242.5" font-size="12">Router</text><rect class="fillacc boxa" x="222" y="254" width="180" height="84" rx="8"/><text x="312" y="300.5" font-size="13.5" class="accent" text-anchor="middle" font-weight="700">Link</text><rect class="fillsurf box" x="412" y="254" width="298" height="84" rx="8"/><text x="424" y="292.5" font-size="12">Ethernet, Wi-Fi, ARP</text><text x="424" y="308.5" font-size="12">Switch, access point, cable</text>
</svg>
</div>
<figcaption>The two models side by side. Real networks follow TCP/IP; OSI is the vocabulary people use to say where a problem is ("a layer 2 issue").</figcaption>
</figure>

<div class="callout tip">
<p><b>A memory aid.</b> From the top, the layers spell &ldquo;All People Seem To Need Data Processing&rdquo;: Application, Presentation, Session, Transport, Network, Data link, Physical.</p>
</div>

### Encapsulation

Each layer wraps the data in its own header, like envelopes inside envelopes:

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: A frame broken into Ethernet header, IP header, TCP">
<svg class="diagram wide" viewBox="0 0 720 398" role="img" aria-label="A frame broken into Ethernet header, IP header, TCP header, encrypted data and trailer, with brackets for frame, packet and segment and bars showing how far each device reads.">
<rect class="fillsurf box" x="30" y="108" width="108" height="54" rx="6"/><text x="84.0" y="131.5" font-size="12.5" text-anchor="middle" font-weight="700">Ethernet</text><text x="84.0" y="147.5" font-size="12.5" text-anchor="middle" font-weight="700">header</text><text x="84.0" y="178" font-size="11" class="faint mn" text-anchor="middle">14 bytes</text><text x="84.0" y="193" font-size="11" class="soft" text-anchor="middle">MAC addresses</text><rect class="fillsurf box" x="142" y="108" width="108" height="54" rx="6"/><text x="196.0" y="131.5" font-size="12.5" text-anchor="middle" font-weight="700">IP</text><text x="196.0" y="147.5" font-size="12.5" text-anchor="middle" font-weight="700">header</text><text x="196.0" y="178" font-size="11" class="faint mn" text-anchor="middle">20+ bytes</text><text x="196.0" y="193" font-size="11" class="soft" text-anchor="middle">IP addresses</text><rect class="fillsurf box" x="254" y="108" width="108" height="54" rx="6"/><text x="308.0" y="131.5" font-size="12.5" text-anchor="middle" font-weight="700">TCP</text><text x="308.0" y="147.5" font-size="12.5" text-anchor="middle" font-weight="700">header</text><text x="308.0" y="178" font-size="11" class="faint mn" text-anchor="middle">20+ bytes</text><text x="308.0" y="193" font-size="11" class="soft" text-anchor="middle">ports, sequence</text><text x="308.0" y="207" font-size="11" class="soft" text-anchor="middle">numbers</text><rect class="fillacc boxa" x="366" y="108" width="246" height="54" rx="6"/><text x="489.0" y="139.5" font-size="12.5" class="accent" text-anchor="middle" font-weight="700">Application data</text><text x="489.0" y="178" font-size="11" class="faint mn" text-anchor="middle">up to ~1,460 bytes</text><text x="489.0" y="193" font-size="11" class="soft" text-anchor="middle">HTTP request, encrypted by TLS</text><rect class="fillsurf box" x="616" y="108" width="100" height="54" rx="6"/><text x="666.0" y="131.5" font-size="12.5" text-anchor="middle" font-weight="700">Ethernet</text><text x="666.0" y="147.5" font-size="12.5" text-anchor="middle" font-weight="700">trailer</text><text x="666.0" y="178" font-size="11" class="faint mn" text-anchor="middle">4 bytes</text><text x="666.0" y="193" font-size="11" class="soft" text-anchor="middle">error check (FCS)</text><line class="ln sfaint thin" x1="30" y1="28" x2="716" y2="28"/><line class="ln sfaint thin" x1="30" y1="28" x2="30" y2="35"/><line class="ln sfaint thin" x1="716" y1="28" x2="716" y2="35"/><text x="373.0" y="22" font-size="12.5" text-anchor="middle" font-weight="700">Frame — one hop on the local network (layer 2)</text><line class="ln sfaint thin" x1="142" y1="62" x2="612" y2="62"/><line class="ln sfaint thin" x1="142" y1="62" x2="142" y2="69"/><line class="ln sfaint thin" x1="612" y1="62" x2="612" y2="69"/><text x="377.0" y="56" font-size="12.5" text-anchor="middle" font-weight="700">Packet — machine to machine (layer 3)</text><line class="ln sfaint thin" x1="254" y1="96" x2="612" y2="96"/><line class="ln sfaint thin" x1="254" y1="96" x2="254" y2="103"/><line class="ln sfaint thin" x1="612" y1="96" x2="612" y2="103"/><text x="433.0" y="90" font-size="12.5" text-anchor="middle" font-weight="700">Segment — program to program (layer 4)</text><text x="10" y="238" font-size="11.5" class="faint" font-weight="700">Who reads how far in</text><text x="30" y="260" font-size="12">Switch: reads the Ethernet header</text><rect class="accfill" x="30" y="266" width="108" height="8" rx="4"/><text x="30" y="294" font-size="12">Router: reads down to the IP header</text><rect class="accfill" x="30" y="300" width="220" height="8" rx="4"/><text x="30" y="328" font-size="12">Stateful firewall: reads down to the TCP header</text><rect class="accfill" x="30" y="334" width="332" height="8" rx="4"/><text x="30" y="362" font-size="12">The two endpoints: read everything, including the data</text><rect class="good" x="30" y="368" width="686" height="8" rx="4"/>
</svg>
</div>
<figcaption>What one packet looks like on the wire, using typical sizes for Ethernet with IPv4 and TCP. Each device reads only as far in as its job needs, which is why a switch, a router and a firewall see different things.</figcaption>
</figure>

A switch reads the Ethernet header, a router reads down to the IP header, a stateful firewall reads the TCP header too, and the two ends read everything. A new frame is built at every hop, while the IP addresses normally stay the same end to end, apart from address translation.

### Loading a web page

1. **Name lookup.** The browser asks a DNS resolver for the address.
2. **Leaving your network.** The packet goes to the default gateway, your router, which usually translates your private address to a public one.
3. **Crossing the internet.** Routers pass it hop by hop.
4. **TCP handshake.** SYN, SYN-ACK, ACK. HTTP/3 uses QUIC over UDP instead and combines steps.
5. **TLS handshake.** The server proves who it is with a certificate and both sides agree on keys. TLS 1.3 needs one round trip before the first request. The server name you ask for is normally visible at the start; Encrypted Client Hello can hide it where supported.
6. **Request and response.** The browser asks for the page, which links to more files fetched the same way.
7. **Rendering.** Many of those files may come from a content delivery network.

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: A request travelling from a laptop through a home">
<svg class="diagram wide" viewBox="0 0 720 436" role="img" aria-label="A request travelling from a laptop through a home router and Internet routers to a web server, with four bars showing where each job happens: Ethernet or Wi-Fi works one hop at a time, IP covers the whole trip, and TCP and TLS run only at the two ends.">
<rect class="fillsurf box" x="24" y="30" width="108" height="54" rx="6"/><text x="78" y="62" font-size="12.5" text-anchor="middle" font-weight="700">Your laptop</text><rect class="fillsurf box" x="210" y="30" width="108" height="54" rx="6"/><text x="264" y="62" font-size="12.5" text-anchor="middle" font-weight="700">Home router</text><rect class="fillsurf box" x="396" y="30" width="108" height="54" rx="6"/><text x="450" y="54" font-size="12.5" text-anchor="middle" font-weight="700">Routers on</text><text x="450" y="70" font-size="12.5" text-anchor="middle" font-weight="700">the Internet</text><rect class="fillsurf box" x="582" y="30" width="108" height="54" rx="6"/><text x="636" y="62" font-size="12.5" text-anchor="middle" font-weight="700">Web server</text><line class="ln sfaint" x1="138" y1="57" x2="199" y2="57"/><path class="accent" d="M204 57 l-8 -4.5 v9 z"/><line class="ln sfaint" x1="324" y1="57" x2="385" y2="57"/><path class="accent" d="M390 57 l-8 -4.5 v9 z"/><line class="ln sfaint" x1="510" y1="57" x2="571" y2="57"/><path class="accent" d="M576 57 l-8 -4.5 v9 z"/><text x="24" y="20" font-size="11.5" class="faint" text-anchor="start" font-weight="700">One request, laptop to server</text><line class="grid" x1="78" y1="128" x2="78" y2="152"/><line class="grid" x1="264" y1="128" x2="264" y2="152"/><line class="grid" x1="450" y1="128" x2="450" y2="152"/><line class="grid" x1="636" y1="128" x2="636" y2="152"/><text x="24" y="124" font-size="12.5" text-anchor="start" font-weight="700">Ethernet or Wi-Fi: gets it to the next device</text><rect class="accfill" x="84" y="134" width="174" height="12" rx="6"/><rect class="accfill" x="270" y="134" width="174" height="12" rx="6"/><rect class="accfill" x="456" y="134" width="174" height="12" rx="6"/><text x="24" y="166" font-size="11.5" class="soft" text-anchor="start">A new frame, with new MAC addresses, is built at every hop.</text><line class="grid" x1="78" y1="208" x2="78" y2="232"/><line class="grid" x1="264" y1="208" x2="264" y2="232"/><line class="grid" x1="450" y1="208" x2="450" y2="232"/><line class="grid" x1="636" y1="208" x2="636" y2="232"/><text x="24" y="204" font-size="12.5" text-anchor="start" font-weight="700">IP: gets it across the Internet</text><rect class="accfill" x="84" y="214" width="546" height="12" rx="6"/><text x="24" y="246" font-size="11.5" class="soft" text-anchor="start">The source and destination IP addresses stay the same all the way; each router only picks the next hop.</text><line class="grid" x1="78" y1="288" x2="78" y2="312"/><line class="grid" x1="264" y1="288" x2="264" y2="312"/><line class="grid" x1="450" y1="288" x2="450" y2="312"/><line class="grid" x1="636" y1="288" x2="636" y2="312"/><text x="24" y="284" font-size="12.5" text-anchor="start" font-weight="700">TCP: keeps the conversation reliable</text><line class="ln sfaint thin dash" x1="132" y1="300" x2="582" y2="300"/><rect class="fillacc boxa" x="24" y="294" width="108" height="12" rx="6"/><rect class="fillacc boxa" x="582" y="294" width="108" height="12" rx="6"/><text x="24" y="326" font-size="11.5" class="soft" text-anchor="start">Only the two ends run it: numbering, resending lost pieces and putting them back in order.</text><line class="grid" x1="78" y1="368" x2="78" y2="392"/><line class="grid" x1="264" y1="368" x2="264" y2="392"/><line class="grid" x1="450" y1="368" x2="450" y2="392"/><line class="grid" x1="636" y1="368" x2="636" y2="392"/><text x="24" y="364" font-size="12.5" text-anchor="start" font-weight="700">TLS or another application protocol: carries the data</text><line class="ln sfaint thin dash" x1="132" y1="380" x2="582" y2="380"/><rect class="good" x="24" y="374" width="108" height="12" rx="6"/><rect class="good" x="582" y="374" width="108" height="12" rx="6"/><text x="24" y="406" font-size="11.5" class="soft" text-anchor="start">TLS encrypts the HTTP data, so routers on the path see addresses and ports but not the content.</text>
</svg>
</div>
<figcaption>One request from your laptop to a server. Ethernet or Wi-Fi gets it to the router, IP gets it across the Internet, TCP keeps the conversation reliable, and TLS or another application protocol carries the data.</figcaption>
</figure>

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: Sequence diagram of the TCP handshake, data transfer and">
<svg class="diagram wide" viewBox="0 0 720 380" role="img" aria-label="Sequence diagram of the TCP handshake, data transfer and connection close between a client and a server.">
<defs><marker id="n3n" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="soft" d="M0 0L10 5L0 10z"/></marker><marker id="n3a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="accfill" d="M0 0L10 5L0 10z"/></marker><marker id="n3w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="warn" d="M0 0L10 5L0 10z"/></marker><marker id="n3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="good" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="fillsurf box" x="100" y="8" width="140" height="34" rx="8"/><text x="170" y="30" font-size="13" text-anchor="middle" font-weight="700">Client</text><line class="ln sfaint thin dash" x1="170" y1="42" x2="170" y2="372"/><rect class="fillsurf box" x="480" y="8" width="140" height="34" rx="8"/><text x="550" y="30" font-size="13" text-anchor="middle" font-weight="700">Server</text><line class="ln sfaint thin dash" x1="550" y1="42" x2="550" y2="372"/><line class="ln sacc" x1="170" y1="66" x2="550" y2="82" marker-end="url(#n3a)"/><text x="360" y="67" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">SYN</text><line class="ln sacc" x1="550" y1="112" x2="170" y2="128" marker-end="url(#n3a)"/><text x="360" y="113" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">SYN-ACK</text><line class="ln sacc" x1="170" y1="158" x2="550" y2="174" marker-end="url(#n3a)"/><text x="360" y="159" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">ACK</text><text x="360" y="202" font-size="12" class="soft" text-anchor="middle">Three messages, one round trip, before any data moves</text><line class="ln sgood" x1="170" y1="230" x2="550" y2="230" marker-end="url(#n3g)"/><line class="ln sgood" x1="550" y1="246" x2="170" y2="246" marker-end="url(#n3g)"/><text x="360" y="219" font-size="12" class="good" text-anchor="middle" font-weight="700">Data both ways (TLS handshake, then HTTP)</text><line class="ln swarn" x1="170" y1="290" x2="550" y2="300" marker-end="url(#n3w)"/><text x="360" y="287" font-size="12.5" class="warn mn" text-anchor="middle" font-weight="700">FIN</text><line class="ln swarn" x1="550" y1="322" x2="170" y2="332" marker-end="url(#n3w)"/><text x="360" y="319" font-size="12.5" class="warn mn" text-anchor="middle" font-weight="700">FIN-ACK</text><line class="ln swarn" x1="170" y1="354" x2="550" y2="364" marker-end="url(#n3w)"/><text x="360" y="351" font-size="12.5" class="warn mn" text-anchor="middle" font-weight="700">ACK</text><text x="360" y="272" font-size="12" class="soft" text-anchor="middle">Closing: each side says it is finished</text>
</svg>
</div>
<figcaption>TCP opens with a three-way handshake and closes with FIN messages. Time passes downwards. With TLS on top, the first request waits two round trips; QUIC (HTTP/3) merges them into one.</figcaption>
</figure>

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: Sequence diagram of the TLS 1.3 handshake showing which">
<svg class="diagram wide" viewBox="0 0 720 430" role="img" aria-label="Sequence diagram of the TLS 1.3 handshake showing which messages are visible on the network and which are encrypted.">
<defs><marker id="n4n" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="soft" d="M0 0L10 5L0 10z"/></marker><marker id="n4a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="accfill" d="M0 0L10 5L0 10z"/></marker><marker id="n4w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="warn" d="M0 0L10 5L0 10z"/></marker><marker id="n4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="good" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="fillwarn boxw" x="10" y="52" width="700" height="132" rx="8"/><rect class="fillgood boxg" x="10" y="192" width="700" height="190" rx="8"/><text x="24" y="72" font-size="11.5" class="warn" font-weight="700">Readable by</text><text x="24" y="86" font-size="11.5" class="warn" font-weight="700">anyone on the path</text><text x="24" y="212" font-size="11.5" class="good" font-weight="700">Encrypted</text><text x="24" y="226" font-size="11.5" class="good" font-weight="700">from here on</text><rect class="fillsurf box" x="80" y="8" width="140" height="34" rx="8"/><text x="150" y="30" font-size="13" text-anchor="middle" font-weight="700">Client (browser)</text><line class="ln sfaint thin dash" x1="150" y1="42" x2="150" y2="382"/><rect class="fillsurf box" x="500" y="8" width="140" height="34" rx="8"/><text x="570" y="30" font-size="13" text-anchor="middle" font-weight="700">Server</text><line class="ln sfaint thin dash" x1="570" y1="42" x2="570" y2="382"/><line class="ln sacc" x1="150" y1="96" x2="570" y2="106" marker-end="url(#n4a)"/><text x="360" y="88" font-size="12.5" class="accent mn" text-anchor="middle" font-weight="700">ClientHello</text><text x="360" y="124" font-size="11.5" class="soft" text-anchor="middle">supported ciphers, a key share, and the server name (SNI)</text><line class="ln sacc" x1="570" y1="152" x2="150" y2="162" marker-end="url(#n4a)"/><text x="360" y="144" font-size="12.5" class="accent mn" text-anchor="middle" font-weight="700">ServerHello</text><text x="360" y="180" font-size="11.5" class="soft" text-anchor="middle">the chosen cipher and its key share: both sides can now derive keys</text><line class="ln sgood" x1="570" y1="248" x2="150" y2="258" marker-end="url(#n4g)"/><text x="360" y="240" font-size="12.5" class="good mn" text-anchor="middle" font-weight="700">EncryptedExtensions · Certificate · CertificateVerify · Finished</text><text x="360" y="276" font-size="11.5" class="soft" text-anchor="middle">the server proves who it is</text><line class="ln sgood" x1="150" y1="306" x2="570" y2="314" marker-end="url(#n4g)"/><text x="360" y="298" font-size="12.5" class="good mn" text-anchor="middle" font-weight="700">Finished</text><text x="360" y="332" font-size="11.5" class="soft" text-anchor="middle">the client confirms; the secure channel is ready</text><text x="360" y="352" font-size="12.5" class="good" text-anchor="middle" font-weight="700">Application data: the HTTP request and reply, both ways</text><line class="ln sgood" x1="150" y1="360" x2="570" y2="360" marker-end="url(#n4g)"/><line class="ln sgood" x1="570" y1="372" x2="150" y2="372" marker-end="url(#n4g)"/><text x="10" y="406" font-size="11.5" class="soft">TLS 1.3 needs one round trip before the first request; TLS 1.2 needed two.</text><text x="10" y="422" font-size="11.5" class="soft">Encrypted Client Hello (ECH) can hide the server name too, where it is supported.</text>
</svg>
</div>
<figcaption>The TLS 1.3 handshake. Time passes downwards. Only the first two messages are readable on the path; the certificate and everything after are encrypted.</figcaption>
</figure>

Most of the topics below change one of these steps.

## Addresses and names

**IPv4** uses 32-bit addresses such as `192.168.1.20`. They ran short, so most networks use private ranges with address translation. **IPv6** uses 128-bit addresses such as `2001:db8::1`. Both usually run side by side.

<div class="tw" tabindex="0" role="region" aria-label="Table: Range, Meaning, Used for">

| Range                                     | Meaning                 | Used for                                             |
| ----------------------------------------- | ----------------------- | ---------------------------------------------------- |
| 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 | IPv4 private (RFC 1918) | Home and office networks; not routed on the internet |
| 127.0.0.0/8 (`127.0.0.1`), `::1`          | Loopback                | A machine talking to itself                          |
| 169.254.0.0/16, `fe80::/10`               | Link-local              | Self-assigned when DHCP fails; local network only    |
| 100.64.0.0/10                             | Carrier-grade NAT       | ISPs sharing one public address among many customers |
| `fc00::/7`                                | IPv6 unique local       | The IPv6 equivalent of private ranges                |
| `2000::/3`                                | IPv6 global unicast     | Public IPv6 addresses                                |

</div>

### Subnets

CIDR notation gives an address and the number of leading bits that identify the network. In `192.168.1.0/24`, 24 bits name the network and 8 are left for hosts.

<div class="tw" tabindex="0" role="region" aria-label="Table: Prefix, Netmask, Addresses, Usable hosts, Typical use">

| Prefix | Netmask         | Addresses  | Usable hosts | Typical use                 |
| ------ | --------------- | ---------- | ------------ | --------------------------- |
| /8     | 255.0.0.0       | 16,777,216 | 16,777,214   | Very large private block    |
| /16    | 255.255.0.0     | 65,536     | 65,534       | Large site                  |
| /24    | 255.255.255.0   | 256        | 254          | A normal home or office LAN |
| /30    | 255.255.255.252 | 4          | 2            | A link between two routers  |
| /32    | 255.255.255.255 | 1          | 1            | One specific host           |

</div>

Usable hosts are normally 2 to the power of (32 minus the prefix), minus the network and broadcast addresses. So `/26` gives 62.

### NAT, ports, DHCP and DNS

**Network address translation** lets many private devices share one public address. Unsolicited connections from outside have nowhere to go, but that is a side effect; a firewall does the real job.

A **port** (0 to 65535) identifies the program on a machine. Ports 0 to 1023 are well known, 1024 to 49151 registered, and higher ones are often used for temporary client connections.

**DHCP** gives a joining device its address, netmask, gateway and DNS server: Discover, Offer, Request, Acknowledge. A rogue DHCP server can hand out a hostile gateway, which is why managed switches offer DHCP snooping.

**DNS** turns names into addresses. Your device asks a recursive resolver, which asks the root servers, then the servers for the top-level domain, then the domain's own name server, and caches the answer. Useful record types:

<div class="tw" tabindex="0" role="region" aria-label="Table: Record, Holds, Why you care">

| Record   | Holds                                           | Why you care                                  |
| -------- | ----------------------------------------------- | --------------------------------------------- |
| A / AAAA | IPv4 / IPv6 address for a name                  | The basic lookup                              |
| CNAME    | An alias to another name                        | Common with CDNs; shows who hosts a site      |
| MX       | Mail servers for a domain                       | Mail routing and phishing checks              |
| TXT      | Free text: SPF, DKIM, DMARC, verification codes | Email authentication; domain ownership proofs |
| NS       | The domain's authoritative name servers         | Who controls the domain's DNS                 |
| PTR      | Reverse lookup: name for an address             | Identifying a host from its IP                |

</div>

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: Diagram of a DNS lookup from the device to">
<svg class="diagram wide" viewBox="0 0 720 450" role="img" aria-label="Diagram of a DNS lookup from the device to a recursive resolver and on to the root, top-level domain and authoritative servers, with six numbered steps.">
<defs><marker id="n5n" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="soft" d="M0 0L10 5L0 10z"/></marker><marker id="n5a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="accfill" d="M0 0L10 5L0 10z"/></marker><marker id="n5w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="warn" d="M0 0L10 5L0 10z"/></marker><marker id="n5g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="good" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="fillsurf box" x="14" y="150" width="128" height="64" rx="8"/><text x="78" y="177" font-size="13" text-anchor="middle" font-weight="700">Your device</text><text x="78" y="195" font-size="11.5" class="soft" text-anchor="middle">stub resolver</text><rect class="fillacc boxa" x="240" y="150" width="160" height="64" rx="8"/><text x="320" y="177" font-size="13" class="accent" text-anchor="middle" font-weight="700">Recursive resolver</text><text x="320" y="195" font-size="11.5" class="soft" text-anchor="middle">ISP or a public resolver</text><rect class="fillsurf box" x="500" y="30" width="206" height="60" rx="8"/><text x="603" y="55" font-size="12.5" text-anchor="middle" font-weight="700">Root servers</text><text x="603" y="73" font-size="11" class="soft" text-anchor="middle">knows who runs .com</text><rect class="fillsurf box" x="500" y="150" width="206" height="60" rx="8"/><text x="603" y="175" font-size="12.5" text-anchor="middle" font-weight="700">.com servers</text><text x="603" y="193" font-size="11" class="soft" text-anchor="middle">knows who runs example.com</text><rect class="fillsurf box" x="500" y="270" width="206" height="60" rx="8"/><text x="603" y="295" font-size="12.5" text-anchor="middle" font-weight="700">example.com’s name server</text><text x="603" y="313" font-size="11" class="soft" text-anchor="middle">holds the real answer</text><line class="ln sacc" x1="142" y1="172" x2="240" y2="172" marker-end="url(#n5a)"/><line class="ln sgood" x1="240" y1="196" x2="142" y2="196" marker-end="url(#n5g)"/><text x="191" y="164" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">1</text><text x="191" y="213" font-size="13" class="good mn" text-anchor="middle" font-weight="700">6</text><line class="ln sacc" x1="400" y1="182" x2="500" y2="60" marker-end="url(#n5a)"/><text x="428" y="118" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">2</text><line class="ln sacc" x1="400" y1="182" x2="500" y2="180" marker-end="url(#n5a)"/><text x="452" y="172" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">3</text><line class="ln sacc" x1="400" y1="182" x2="500" y2="300" marker-end="url(#n5a)"/><text x="428" y="250" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">4</text><text x="14" y="336" font-size="12">1  The device asks its resolver for www.example.com.</text><text x="14" y="354" font-size="12">2  The resolver asks a root server, which points to the .com servers.</text><text x="14" y="372" font-size="12">3  The resolver asks a .com server, which points to example.com’s name server.</text><text x="14" y="390" font-size="12">4  The resolver asks that name server and receives the address.</text><text x="14" y="408" font-size="12">5  The resolver caches it for the record’s TTL, so repeats are instant.</text><text x="14" y="426" font-size="12">6  The resolver answers the device.</text><text x="191" y="128" font-size="11.5" class="warn" text-anchor="middle" font-weight="700">This hop is what</text><text x="191" y="142" font-size="11.5" class="warn" text-anchor="middle" font-weight="700">DoH and DoT encrypt</text><text x="14" y="22" font-size="12" class="faint" font-weight="700">Names are resolved from the top down, but the resolver does the walking.</text>
</svg>
</div>
<figcaption>A DNS lookup with nothing cached. In practice most lookups are faster, because the resolver already knows the root and .com servers and often has the answer cached.</figcaption>
</figure>

Plain DNS is not encrypted. **DNS over HTTPS** and **DNS over TLS** hide your lookups from the local network, but not from the resolver. **DNSSEC** is different: it signs answers so they can be checked, and encrypts nothing.

### MAC addresses and ARP

On a local network devices use hardware (MAC) addresses. **ARP** asks which one owns an IP address. It has no authentication, so another device can lie. Many phones and computers use randomised MAC addresses on Wi-Fi to reduce tracking.

## Devices and protocols

<div class="tw" tabindex="0" role="region" aria-label="Table: Device, Layer, What it does, Security note">

| Device                        | Layer  | What it does                                                          | Security note                                               |
| ----------------------------- | ------ | --------------------------------------------------------------------- | ----------------------------------------------------------- |
| Switch                        | 2      | Forwards frames to the right port using a table of MAC addresses      | Managed switches add VLANs, port security and DHCP snooping |
| Router                        | 3      | Forwards packets between networks using IP addresses                  | Default passwords and old firmware are the usual weaknesses |
| Access point                  | 2      | Connects Wi-Fi devices to the wired network                           | Use WPA3 or WPA2-AES; turn off WPS                          |
| Modem                         | 1/2    | Converts the ISP signal for your router                               | Often ISP-managed                                           |
| Firewall                      | 3 to 7 | Allows or blocks traffic by rules (address, port, application, state) | Default-deny inbound; log what is blocked                   |
| IDS / IPS                     | 3 to 7 | Detects (IDS) or blocks (IPS) suspicious traffic patterns             | Needs tuning or it floods you with alerts                   |
| Load balancer / reverse proxy | 4 to 7 | Spreads traffic over several servers                                  | Often the point where TLS ends                              |
| Hub (obsolete)                | 1      | Repeats everything to every port                                      | Anyone connected sees all traffic                           |

</div>

A **VLAN** splits one physical network into separate logical ones, so a compromised smart television need not reach your files. Traffic between them passes a router or firewall where rules apply. A **stateful** firewall remembers outgoing connections and lets the replies in.

### Ports worth knowing

<div class="tw" tabindex="0" role="region" aria-label="Table: Port, Protocol, Used for, Risk or note">

| Port             | Protocol                 | Used for                    | Risk or note                                                  |
| ---------------- | ------------------------ | --------------------------- | ------------------------------------------------------------- |
| 20, 21           | FTP                      | File transfer               | Sends passwords in clear text; use SFTP                       |
| 22               | SSH                      | Remote shell, SFTP, tunnels | Constant brute-force target; use keys                         |
| 23               | Telnet                   | Old remote shell            | Clear text; never expose it                                   |
| 25               | SMTP                     | Mail between servers        | Spam and open-relay abuse                                     |
| 53               | DNS (UDP and TCP)        | Name lookups                | Spoofing, tunnelling, amplification                           |
| 67, 68           | DHCP                     | Address assignment          | Rogue servers                                                 |
| 80               | HTTP                     | Web, unencrypted            | Readable and changeable on the path                           |
| 123              | NTP                      | Time                        | Used in reflection attacks if open                            |
| 143, 993         | IMAP / IMAPS             | Reading mail                | 993 is the encrypted one                                      |
| 161              | SNMP                     | Device monitoring           | Weak default community strings                                |
| 389, 636         | LDAP / LDAPS             | Directory services          | Active Directory enumeration                                  |
| 443              | HTTPS                    | Web, encrypted              | Also carries tunnels and malware, so it is rarely blocked     |
| 445              | SMB                      | Windows file sharing        | Ransomware and lateral movement; never expose to the internet |
| 587, 465         | SMTP submission          | Sending mail from clients   | Authenticated and encrypted                                   |
| 1433, 3306, 5432 | MSSQL, MySQL, PostgreSQL | Databases                   | Keep them internal                                            |
| 3389             | RDP                      | Windows remote desktop      | A common ransomware entry point; use a VPN and MFA            |
| 5900             | VNC                      | Remote desktop              | Often weak or no authentication                               |
| 51820 (UDP)      | WireGuard                | VPN (default port)          | Stays silent to unauthenticated probes                        |

</div>

<div class="callout security">
<p><b>Ports are not secrets.</b> Running a service on a different port does not make it safe: scanners check every port. Close what you do not use, patch what you do and require strong authentication.</p>
</div>

## Looking at your network

Windows PowerShell:

```
ipconfig /all
Get-NetIPConfiguration
Get-NetTCPConnection -State Established |
  Select-Object LocalPort, RemoteAddress, RemotePort, @{n='Process';e={(Get-Process -Id $_.OwningProcess).ProcessName}}
Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
Resolve-DnsName example.com -Type A
Test-NetConnection example.com -Port 443
tracert example.com
arp -a
route print
```

Linux:

```
ip addr
ip route
ip neigh
resolvectl status
ss -tulpn
ss -tnp state established
dig example.com A +short
dig -x 192.0.2.10
traceroute example.com
curl -I https://example.com
```

### Packet capture

Wireshark and `tcpdump` show what crosses an interface. Capture only where you are allowed to.

<div class="tw" tabindex="0" role="region" aria-label="Table: Goal, Wireshark display filter, tcpdump">

| Goal                                   | Wireshark display filter                   | Tcpdump                   |
| -------------------------------------- | ------------------------------------------ | ------------------------- |
| One host                               | `ip.addr == 192.168.1.20`                  | `host 192.168.1.20`       |
| One port                               | `tcp.port == 443`                          | `port 443`                |
| DNS only                               | `dns`                                      | `port 53`                 |
| Start of TCP connections               | `tcp.flags.syn == 1 && tcp.flags.ack == 0` | `tcp[tcpflags] & (tcp-syn | Tcp-ack) == tcp-syn` |
| TLS client hellos (shows server names) | `tls.handshake.type == 1`                  |                           |
| Clear-text web traffic                 | `http`                                     | `port 80`                 |

</div>

```
sudo tcpdump -i any -n port 53 -c 20
sudo tcpdump -i eth0 -w capture.pcap
```

<div class="callout tip">
<p><b>What you will notice.</b> Web content is usually encrypted, but DNS lookups and the server name in the TLS hello are often visible. That metadata is what an observer works with, and the reason encrypted DNS, Encrypted Client Hello and VPNs exist.</p>
</div>

### Scanning

```
nmap -sn 192.168.1.0/24
nmap -sV 192.168.1.1
nmap -p 22,80,443 192.168.1.20
```

These find hosts, identify services and check chosen ports.

<div class="callout security">
<p><b>Write down what you may scan first.</b> Scanning other people's networks without permission can be a crime.</p>
</div>

## Network security

### Common attacks and defences

<div class="tw" tabindex="0" role="region" aria-label="Table: Attack, How it works, Defence">

| Attack                                         | How it works                                                    | Defence                                                    |
| ---------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------- |
| Port scanning or reconnaissance (ATT&CK T1046) | Probes addresses and ports to map what is running               | Close unused services; firewall; alert on scans            |
| ARP spoofing (T1557.002)                       | Sends fake ARP replies so traffic goes through the attacker     | Dynamic ARP inspection; encrypted protocols; VLANs         |
| DNS spoofing / cache poisoning                 | Feeds a resolver false answers so a name points to the attacker | DNSSEC; trusted resolvers; HTTPS with certificate checks   |
| Man-in-the-middle                              | Sits on the path and reads or changes traffic                   | TLS everywhere; certificate warnings taken seriously; HSTS |
| Evil twin / rogue access point                 | A fake Wi-Fi network with a familiar name                       | WPA3-Enterprise or a VPN; do not auto-join open networks   |
| Denial of service (DoS, DDoS)                  | Floods a target with traffic or requests until it fails         | Rate limits, CDN or scrubbing service, upstream filtering  |
| SYN flood                                      | Opens many half-finished TCP connections to exhaust a server    | SYN cookies; connection limits                             |
| Session hijacking                              | Steals a session cookie or token to act as the user             | HTTPS, secure and HttpOnly cookies, short sessions         |
| VLAN hopping                                   | Tricks a switch into sending traffic to another VLAN            | Disable unused ports and trunk auto-negotiation            |
| DNS tunnelling or exfiltration (T1071.004)     | Hides data in DNS queries to get past firewalls                 | Monitor query length and volume; restrict resolvers        |
| Lateral movement                               | Uses SMB, RDP or stolen credentials to hop between machines     | Segmentation; block SMB between workstations; MFA          |

</div>

### Signs worth a closer look

<div class="tw" tabindex="0" role="region" aria-label="Table: Indicator, What it may mean">

| Indicator                                                 | What it may mean                                                             |
| --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Connections at a fixed interval (every 60 s, for example) | **Beaconing**: malware checking in with its controller                       |
| Many DNS lookups of long, random-looking names            | A domain-generation algorithm, or DNS tunnelling                             |
| Large outbound transfers at odd hours                     | Data exfiltration                                                            |
| A workstation talking to many others over SMB or RDP      | Lateral movement                                                             |
| A new listening port or service on a machine              | A backdoor or an unapproved service                                          |
| Connections to Tor relays from a server                   | Policy breach or command-and-control through Tor                             |
| Encrypted traffic to a rare destination on port 443       | Common cover for malware; check the destination's reputation and certificate |

</div>

### A home network checklist

1. Change the router's admin password and the Wi-Fi password. Turn off WPS and remote administration.
2. Use WPA3, or WPA2 with AES.
3. Update router firmware.
4. Put visitors and smart devices on a separate network.
5. From outside your network, check what your own address exposes, and close what you did not mean to publish.
6. Use a resolver you trust, encrypted where your system supports it.
7. Occasionally list the devices on your network and compare with what you expect.

## VPNs

<div class="def">
<b>Virtual private network (VPN)</b>
<p>A VPN is an encrypted tunnel to a server. Sites see the server's address, and the local network sees only encrypted traffic to the server. It <b>moves trust</b>: the provider now sees what your internet provider used to. It is not an anonymity tool.</p>
</div>

<div class="tw" tabindex="0" role="region" aria-label="Table: Kind, Purpose, Example">

| Kind                   | Purpose                                                          | Example                                                  |
| ---------------------- | ---------------------------------------------------------------- | -------------------------------------------------------- |
| Remote access          | Connect one device into a private network                        | Employee reaching the office; you reaching a home server |
| Site-to-site           | Join two whole networks                                          | Two branch offices, usually IPsec                        |
| Commercial privacy VPN | Hide traffic from the local network and change apparent location | Subscription services                                    |
| Self-hosted VPN        | Remote access through a server you control                       | WireGuard on a home server or a small cloud machine      |

</div>

<div class="tw" tabindex="0" role="region" aria-label="Table: Protocol, Notes">

| Protocol                 | Notes                                                                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| WireGuard                | Modern, small code base, fast, UDP only. Uses a fixed set of strong algorithms rather than negotiating, which keeps it simple to audit. |
| OpenVPN                  | Long established and flexible, TLS-based, runs over UDP or TCP, so it can use port 443 where networks block others.                     |
| IPsec / IKEv2            | Built into most operating systems; common in corporate and mobile use; reconnects well when a phone changes network.                    |
| PPTP, L2TP without IPsec | Obsolete or weak. Do not use.                                                                                                           |

</div>

Check for leaks: DNS or IPv6 traffic bypassing the tunnel, a missing kill switch, split tunnelling that leaves more exposed than you think, and browser features such as WebRTC revealing addresses.

<div class="callout security">
<p><b>What a VPN does not do.</b> It does not stop tracking by accounts, cookies or browser fingerprints, so being logged in still names you. It does not protect against malware or phishing. A &ldquo;no logs&rdquo; promise is a claim you cannot check yourself.</p>
</div>

A WireGuard client in outline:

```
[Interface]
PrivateKey = <generated on this device, never shared>
Address    = 10.8.0.2/32
DNS        = 10.8.0.1

[Peer]
PublicKey  = <the server's public key>
Endpoint   = vpn.example.com:51820
AllowedIPs = 0.0.0.0/0, ::/0
PersistentKeepalive = 25
```

`AllowedIPs` chooses what goes into the tunnel and which source addresses the peer may use. A narrower range makes a private-network-only tunnel. Keep private keys out of notes, screenshots and repositories.

## Tor

<div class="def">
<b>Tor</b>
<p>Tor sends traffic through three volunteer relays. The <b>entry</b> relay knows who you are but not where you are going. The <b>exit</b> relay knows the destination but not who you are. The middle one knows neither. Websites see the exit relay's address.</p>
</div>

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: Tor circuit from You through guard, middle and exit">
<svg class="diagram wide" viewBox="0 0 720 290" role="img" aria-label="Tor circuit from You through guard, middle and exit to the website, with layers of encryption on each link and a grid of who can see what.">
<defs><marker id="n6n" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="soft" d="M0 0L10 5L0 10z"/></marker><marker id="n6a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="accfill" d="M0 0L10 5L0 10z"/></marker><marker id="n6w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="warn" d="M0 0L10 5L0 10z"/></marker><marker id="n6g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="good" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="fillsurf box" x="168" y="14" width="84" height="40" rx="8"/><text x="210" y="39" font-size="13" text-anchor="middle" font-weight="700">You</text><rect class="fillacc boxa" x="284" y="14" width="84" height="40" rx="8"/><text x="326" y="39" font-size="13" class="accent" text-anchor="middle" font-weight="700">Guard</text><rect class="fillacc boxa" x="400" y="14" width="84" height="40" rx="8"/><text x="442" y="39" font-size="13" class="accent" text-anchor="middle" font-weight="700">Middle</text><rect class="fillacc boxa" x="516" y="14" width="84" height="40" rx="8"/><text x="558" y="39" font-size="13" class="accent" text-anchor="middle" font-weight="700">Exit</text><rect class="fillsurf box" x="632" y="14" width="84" height="40" rx="8"/><text x="674" y="39" font-size="13" text-anchor="middle" font-weight="700">Website</text><line class="ln sacc" x1="252" y1="28.0" x2="284" y2="28.0"/><line class="ln sacc" x1="252" y1="34.0" x2="284" y2="34.0"/><line class="ln sacc" x1="252" y1="40.0" x2="282" y2="40.0"/><text x="268.0" y="74" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">3</text><line class="ln sacc" x1="368" y1="31.0" x2="400" y2="31.0"/><line class="ln sacc" x1="368" y1="37.0" x2="398" y2="37.0"/><text x="384.0" y="74" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">2</text><line class="ln sacc" x1="484" y1="34.0" x2="514" y2="34.0"/><text x="500.0" y="74" font-size="13" class="accent mn" text-anchor="middle" font-weight="700">1</text><line class="ln swarn dash" x1="600" y1="34" x2="630" y2="34" marker-end="url(#n6w)"/><text x="616.0" y="74" font-size="13" class="warn mn" text-anchor="middle" font-weight="700">0</text><text x="10" y="28" font-size="11.5" class="faint">Layers of</text><text x="10" y="42" font-size="11.5" class="faint">encryption left</text><text x="10" y="56" font-size="11.5" class="faint">on your data</text><text x="10" y="98" font-size="11.5" class="faint" font-weight="700">Who can see what</text><line class="grid" x1="10" y1="102" x2="710" y2="102"/><text x="10" y="122" font-size="12.5">Your IP address</text><rect class="fillwarn boxw" x="186" y="109" width="48" height="22" rx="5"/><text x="210" y="125" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><rect class="fillwarn boxw" x="302" y="109" width="48" height="22" rx="5"/><text x="326" y="125" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><rect class="fillgood boxg" x="418" y="109" width="48" height="22" rx="5"/><text x="442" y="125" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><rect class="fillgood boxg" x="534" y="109" width="48" height="22" rx="5"/><text x="558" y="125" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><rect class="fillgood boxg" x="650" y="109" width="48" height="22" rx="5"/><text x="674" y="125" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><line class="grid" x1="10" y1="136" x2="710" y2="136"/><text x="10" y="156" font-size="12.5">Which site you visit</text><rect class="fillwarn boxw" x="186" y="143" width="48" height="22" rx="5"/><text x="210" y="159" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><rect class="fillgood boxg" x="302" y="143" width="48" height="22" rx="5"/><text x="326" y="159" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><rect class="fillgood boxg" x="418" y="143" width="48" height="22" rx="5"/><text x="442" y="159" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><rect class="fillwarn boxw" x="534" y="143" width="48" height="22" rx="5"/><text x="558" y="159" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><rect class="fillwarn boxw" x="650" y="143" width="48" height="22" rx="5"/><text x="674" y="159" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><line class="grid" x1="10" y1="170" x2="710" y2="170"/><text x="10" y="190" font-size="12.5">Page content over plain HTTP</text><rect class="fillwarn boxw" x="186" y="177" width="48" height="22" rx="5"/><text x="210" y="193" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><rect class="fillgood boxg" x="302" y="177" width="48" height="22" rx="5"/><text x="326" y="193" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><rect class="fillgood boxg" x="418" y="177" width="48" height="22" rx="5"/><text x="442" y="193" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><rect class="fillwarn boxw" x="534" y="177" width="48" height="22" rx="5"/><text x="558" y="193" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><rect class="fillwarn boxw" x="650" y="177" width="48" height="22" rx="5"/><text x="674" y="193" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><line class="grid" x1="10" y1="204" x2="710" y2="204"/><text x="10" y="224" font-size="12.5">Page content over HTTPS</text><rect class="fillwarn boxw" x="186" y="211" width="48" height="22" rx="5"/><text x="210" y="227" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><rect class="fillgood boxg" x="302" y="211" width="48" height="22" rx="5"/><text x="326" y="227" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><rect class="fillgood boxg" x="418" y="211" width="48" height="22" rx="5"/><text x="442" y="227" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><rect class="fillgood boxg" x="534" y="211" width="48" height="22" rx="5"/><text x="558" y="227" font-size="11.5" class="good mn" text-anchor="middle" font-weight="700">blind</text><rect class="fillwarn boxw" x="650" y="211" width="48" height="22" rx="5"/><text x="674" y="227" font-size="11.5" class="warn mn" text-anchor="middle" font-weight="700">sees</text><text x="10" y="262" font-size="11.5" class="soft">The guard knows who you are but not where you go; the exit knows where you go but not who you are.</text><text x="10" y="278" font-size="11.5" class="soft">Within one circuit the relays are different, so no single relay sees both.</text>
</svg>
</div>
<figcaption>How Tor splits knowledge: each relay sees only its neighbours. The lines between nodes show how many encryption layers still wrap your data. HTTPS is what protects the content once it leaves the exit.</figcaption>
</figure>

- **Use HTTPS.** At the exit, plain HTTP can be read and changed. With HTTPS the exit sees which site you visit but not the content.
- **Use Tor Browser as it comes.** It makes users look alike; extra add-ons and settings make you stand out.
- **Do not log in to accounts that name you** and expect anonymity.
- **Do not open downloaded documents** in other programs while online, and keep the browser updated.
- **Onion services** (addresses ending `.onion`) stay inside Tor, with no exit relay, and hide the server's location.
- **Bridges** are unlisted relays for networks that block Tor, and pluggable transports disguise the connection. Which transports exist changes, so check the current settings.

Limits and risks:

<div class="tw" tabindex="0" role="region" aria-label="Table: Risk, Explanation">

| Risk                      | Explanation                                                                                                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Traffic correlation       | An observer who can watch both ends (your connection and the destination) can match timing and volume. Tor does not defend against an observer who can see both ends. |
| Malicious exit relays     | A hostile exit can attack unencrypted traffic. Use HTTPS or onion addresses.                                                                                          |
| Browser and user mistakes | Most real-world de-anonymisation comes from behaviour or software bugs, not from breaking the network itself.                                                         |
| Blocking by sites         | Many sites treat Tor users as suspicious and show challenges or refuse access.                                                                                        |
| Speed                     | Three hops through volunteer machines is slower than a direct connection.                                                                                             |
| Visibility                | Your ISP can see you connect to Tor (or a bridge), though not what you do.                                                                                            |

</div>

<div class="callout tip">
<p><b>Tor and a VPN together.</b> The Tor Project generally advises using Tor Browser on its own unless you understand what the combination adds. A VPN adds a second party that can see your real address, and it changes who sees what.</p>
</div>

## I2P

<div class="def">
<b>Invisible Internet Project (I2P)</b>
<p>I2P is an anonymity network mainly for services inside it, such as <code>.i2p</code> sites. Every participant routes for others.</p>
</div>

- It builds short-lived **one-way tunnels**, so requests and replies take different paths.
- **Garlic routing** bundles several messages together.
- A **distributed network database** replaces a central directory.
- Its transports are NTCP2 over TCP and SSU2 over UDP.

Compared with Tor:

<div class="tw" tabindex="0" role="region" aria-label="Table: Tor, I2P">

|                    | Tor                                                         | I2P                                                                            |
| ------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Main use           | Reach the normal internet anonymously; also onion services  | Run and reach services **inside** the network                                  |
| Switching style    | Circuit-switched: one path (circuit) per session            | Packet-switched: messages can take different tunnels                           |
| Direction          | Two-way circuits                                            | One-way inbound and outbound tunnels                                           |
| Directory          | A small set of directory authorities publish the relay list | Distributed network database; no central authority                             |
| Leaving to the web | Exit relays are central to the design                       | Possible through an outproxy, which is a weak point and not the design goal    |
| Network size       | Large, with a big user base                                 | Much smaller                                                                   |
| Software           | Tor Browser (all-in-one)                                    | Java I2P and i2pd (a C++ implementation), used with a browser set to its proxy |

</div>

Install I2P from the official project, verify the download, use a separate browser profile, and treat sites there like any unknown site.

## Proxies

<div class="def">
<b>Proxy</b>
<p>A proxy sends traffic for you, so the destination sees its address. A proxy by itself does <b>not encrypt</b> anything.</p>
</div>

<div class="tw" tabindex="0" role="region" aria-label="Table: Type, Works with, What it does">

| Type               | Works with                                  | What it does                                                                                                                                           |
| ------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| HTTP proxy         | Web traffic                                 | Understands HTTP, so it can cache and filter. For HTTPS it uses the CONNECT method to open a tunnel; it sees the host you contact but not the content. |
| SOCKS5 proxy       | Any TCP traffic (and UDP with some servers) | Does not understand the protocol; it just passes bytes. More general than HTTP. Can send the hostname to the proxy so name lookups happen there.       |
| Forward proxy      | Clients                                     | Sits in front of users: company filters, school filters, caching                                                                                       |
| Reverse proxy      | Servers                                     | Sits in front of a website: load balancing, TLS termination, hiding the real servers. A CDN is a large reverse proxy.                                  |
| Transparent proxy  | Clients, unaware                            | The network forces traffic through it; the user does not configure anything                                                                            |
| Intercepting proxy | Testing                                     | Lets a tester view and change requests: Burp Suite and OWASP ZAP                                                                                       |

</div>

<div class="tw" tabindex="0" role="region" aria-label="Table: It can, It cannot">

| It can                                         | It cannot                                                                   |
| ---------------------------------------------- | --------------------------------------------------------------------------- |
| Hide your address from the destination         | Encrypt traffic that was not already encrypted                              |
| Let you reach a site blocked on your network   | Hide what you do from the proxy operator                                    |
| Filter, log and cache for a whole organisation | Stop cookies, logins and browser fingerprints from identifying you          |
| Be chained to others, or used as a pivot       | Protect you if it is malicious (it can read and change unencrypted traffic) |

</div>

```
curl -x http://proxy.example:3128 https://example.com
curl --socks5-hostname 127.0.0.1:1080 https://example.com
curl --socks5-hostname 127.0.0.1:9050 https://example.com
```

<div class="callout tip">
<p><b>Why socks5h matters.</b> If your computer does the name lookup itself and only sends the connection through the proxy, the lookup still goes to your normal resolver and reveals the site. Using <code>--socks5-hostname</code> (or <code>socks5h://</code>) lets the proxy do it. By default the Tor daemon listens on port 9050 and Tor Browser on 9150.</p>
</div>

<div class="callout security">
<p><b>Free public proxies.</b> They may read or change your traffic, inject ads or steal logins. Do not log in through them.</p>
</div>

## Content delivery networks

<div class="def">
<b>Content delivery network (CDN)</b>
<p>A content delivery network keeps copies of a site close to visitors. Many act as a reverse proxy for the whole site: DNS points at the network, which ends the visitor's TLS connection and talks to the origin server. That brings speed, protection against floods and filtering features, but the network can read the traffic at its edge, and one provider's outage can affect many sites.</p>
</div>

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: Request flow showing a cache hit answered by the">
<svg class="diagram wide" viewBox="0 0 720 388" role="img" aria-label="Request flow showing a cache hit answered by the edge server, and a cache miss that goes to the origin server and is then cached.">
<defs><marker id="n9n" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="soft" d="M0 0L10 5L0 10z"/></marker><marker id="n9a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="accfill" d="M0 0L10 5L0 10z"/></marker><marker id="n9w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="warn" d="M0 0L10 5L0 10z"/></marker><marker id="n9g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="good" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="fillsurf box" x="14" y="20" width="136" height="62" rx="8"/><text x="82" y="47" font-size="13" text-anchor="middle" font-weight="700">Visitor</text><text x="82" y="65" font-size="11.5" class="soft" text-anchor="middle">browser</text><rect class="fillacc boxa" x="292" y="20" width="136" height="62" rx="8"/><text x="360" y="47" font-size="13" class="accent" text-anchor="middle" font-weight="700">Edge server</text><text x="360" y="65" font-size="11.5" class="soft" text-anchor="middle">nearby CDN cache</text><rect class="fillsurf box" x="570" y="20" width="136" height="62" rx="8"/><text x="638" y="47" font-size="13" text-anchor="middle" font-weight="700">Origin server</text><text x="638" y="65" font-size="11.5" class="soft" text-anchor="middle">the real site</text><line class="ln sfaint thin dash" x1="82" y1="82" x2="82" y2="330"/><line class="ln sfaint thin dash" x1="360" y1="82" x2="360" y2="330"/><line class="ln sfaint thin dash" x1="638" y1="82" x2="638" y2="330"/><rect class="fillgood boxg" x="10" y="100" width="700" height="94" rx="8"/><text x="24" y="120" font-size="12.5" class="good" font-weight="700">Cache hit — the common case</text><line class="ln sacc" x1="82" y1="144" x2="360" y2="144" marker-end="url(#n9a)"/><text x="221" y="138" font-size="12" class="accent" text-anchor="middle" font-weight="700">1  request</text><line class="ln sgood" x1="360" y1="174" x2="82" y2="174" marker-end="url(#n9g)"/><text x="221" y="168" font-size="12" class="good" text-anchor="middle" font-weight="700">2  served from cache, fast</text><rect class="fillwarn boxw" x="10" y="206" width="700" height="150" rx="8"/><text x="24" y="226" font-size="12.5" class="warn" font-weight="700">Cache miss — first request, or the copy has expired</text><line class="ln sacc" x1="82" y1="248" x2="360" y2="248" marker-end="url(#n9a)"/><text x="221" y="242" font-size="12" class="accent" text-anchor="middle" font-weight="700">3  request</text><line class="ln swarn" x1="360" y1="272" x2="638" y2="272" marker-end="url(#n9w)"/><text x="499" y="266" font-size="12" class="warn" text-anchor="middle" font-weight="700">4  edge asks the origin</text><line class="ln swarn" x1="638" y1="298" x2="360" y2="298" marker-end="url(#n9w)"/><text x="499" y="292" font-size="12" class="warn" text-anchor="middle" font-weight="700">5  origin replies</text><line class="ln sgood" x1="360" y1="328" x2="82" y2="328" marker-end="url(#n9g)"/><text x="221" y="322" font-size="12" class="good" text-anchor="middle" font-weight="700">6  reply, and the edge keeps a copy</text><text x="360" y="376" font-size="11.5" class="soft" text-anchor="middle">The edge also ends the visitor’s TLS connection, so it can see the plain request. That is the privacy trade for the speed.</text>
</svg>
</div>
<figcaption>A CDN edge answers most requests from its cache and only goes back to the origin on a miss.</figcaption>
</figure>

<div class="tw" tabindex="0" role="region" aria-label="Table: Situation, Meaning">

| Situation                                                                           | Meaning                                                                |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| An address belongs to a CDN such as Cloudflare or Akamai                            | It tells you the CDN, **not** who owns the site or where its server is |
| `server: cloudflare` or a `cf-ray` header in a response                             | The site is behind Cloudflare; other providers have their own headers  |
| A CNAME pointing at a CDN hostname                                                  | The site uses that CDN                                                 |
| Origin address leaks through old DNS records, mail headers or a forgotten subdomain | An attacker or analyst can go around the CDN to the real server        |

</div>

```
Resolve-DnsName example.com -Type CNAME
curl -sI https://example.com | head -20
whois 203.0.113.10
```

**Domain fronting** (ATT&CK T1090.004) shows one name to the network while asking for another inside the encrypted connection. Major providers have restricted it, so do not rely on it.

## SSH tunnels

SSH can carry other connections inside its encrypted channel.

<div class="tw" tabindex="0" role="region" aria-label="Table: Type, Flag, Direction, Typical use">

| Type            | Flag             | Direction                                                      | Typical use                                                      |
| --------------- | ---------------- | -------------------------------------------------------------- | ---------------------------------------------------------------- |
| Local forward   | `-L`             | A port on your machine leads to a service seen from the server | Reach an internal web page or database through a jump host       |
| Remote forward  | `-R`             | A port on the server leads back to a service on your machine   | Share a local service, or let the server reach into your network |
| Dynamic forward | `-D`             | A local SOCKS5 proxy whose traffic exits from the server       | Route a browser or tool through the server                       |
| Jump host       | `-J` (ProxyJump) | Hops through one or more servers to reach a target             | Reach a machine only visible from a bastion                      |

</div>

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: Three diagrams of SSH local, remote and dynamic forwarding">
<svg class="diagram wide" viewBox="0 0 720 494" role="img" aria-label="Three diagrams of SSH local, remote and dynamic forwarding showing where the port listens and which way traffic flows.">
<defs><marker id="n8n" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="soft" d="M0 0L10 5L0 10z"/></marker><marker id="n8a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="accfill" d="M0 0L10 5L0 10z"/></marker><marker id="n8w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="warn" d="M0 0L10 5L0 10z"/></marker><marker id="n8g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="good" d="M0 0L10 5L0 10z"/></marker></defs>
<text x="10" y="22" font-size="13" class="accent" font-weight="700">-L  Local forward</text><text x="10" y="41" font-size="12" class="mn">ssh -L 8080:10.0.0.5:5432 user@bastion</text><rect class="fillsurf box" x="14" y="76" width="136" height="56" rx="8"/><text x="82" y="100" font-size="12.5" text-anchor="middle" font-weight="700">Your machine</text><text x="82" y="118" font-size="11" class="soft" text-anchor="middle">app connects locally</text><rect class="fillsurf box" x="292" y="76" width="136" height="56" rx="8"/><text x="360" y="100" font-size="12.5" text-anchor="middle" font-weight="700">SSH server</text><text x="360" y="118" font-size="11" class="soft" text-anchor="middle">the bastion</text><rect class="fillsurf box" x="570" y="76" width="136" height="56" rx="8"/><text x="638" y="100" font-size="12.5" text-anchor="middle" font-weight="700">10.0.0.5:5432</text><text x="638" y="118" font-size="11" class="soft" text-anchor="middle">internal database</text><rect class="fillacc" x="152" y="97" width="138" height="14" rx="7"/><text x="221" y="108" font-size="10.5" class="accent" text-anchor="middle" font-weight="700">encrypted SSH</text><line class="ln sfaint dash" x1="430" y1="104" x2="568" y2="104"/><text x="499" y="96" font-size="10.5" class="faint" text-anchor="middle">normal connection</text><line class="ln sacc" x1="30" y1="146" x2="690" y2="146" marker-end="url(#n8a)"/><rect class="fillwarn boxw" x="14" y="50" width="170" height="20" rx="10"/><text x="99.0" y="64" font-size="11" class="warn mn" text-anchor="middle" font-weight="700">listens 127.0.0.1:8080</text><text x="360" y="164" font-size="11.5" class="soft" text-anchor="middle">You reach an internal service as if it were on your own machine.</text><text x="10" y="182" font-size="13" class="accent" font-weight="700">-R  Remote forward</text><text x="10" y="201" font-size="12" class="mn">ssh -R 9000:localhost:3000 user@server</text><rect class="fillsurf box" x="14" y="236" width="136" height="56" rx="8"/><text x="82" y="260" font-size="12.5" text-anchor="middle" font-weight="700">Your machine</text><text x="82" y="278" font-size="11" class="soft" text-anchor="middle">localhost:3000</text><rect class="fillsurf box" x="292" y="236" width="136" height="56" rx="8"/><text x="360" y="260" font-size="12.5" text-anchor="middle" font-weight="700">SSH server</text><text x="360" y="278" font-size="11" class="soft" text-anchor="middle">public side</text><rect class="fillsurf box" x="570" y="236" width="136" height="56" rx="8"/><text x="638" y="260" font-size="12.5" text-anchor="middle" font-weight="700">A client</text><text x="638" y="278" font-size="11" class="soft" text-anchor="middle">connects to the server</text><rect class="fillacc" x="152" y="257" width="138" height="14" rx="7"/><text x="221" y="268" font-size="10.5" class="accent" text-anchor="middle" font-weight="700">encrypted SSH</text><line class="ln sfaint dash" x1="430" y1="264" x2="568" y2="264"/><text x="499" y="256" font-size="10.5" class="faint" text-anchor="middle">normal connection</text><line class="ln sacc" x1="690" y1="306" x2="30" y2="306" marker-end="url(#n8a)"/><rect class="fillwarn boxw" x="275.0" y="210" width="170" height="20" rx="10"/><text x="360.0" y="224" font-size="11" class="warn mn" text-anchor="middle" font-weight="700">listens :9000</text><text x="360" y="324" font-size="11.5" class="soft" text-anchor="middle">Connections to the server’s port 9000 are carried back to your machine.</text><text x="10" y="342" font-size="13" class="accent" font-weight="700">-D  Dynamic forward</text><text x="10" y="361" font-size="12" class="mn">ssh -D 1080 user@server</text><rect class="fillsurf box" x="14" y="396" width="136" height="56" rx="8"/><text x="82" y="420" font-size="12.5" text-anchor="middle" font-weight="700">Your browser</text><text x="82" y="438" font-size="11" class="soft" text-anchor="middle">uses a SOCKS proxy</text><rect class="fillsurf box" x="292" y="396" width="136" height="56" rx="8"/><text x="360" y="420" font-size="12.5" text-anchor="middle" font-weight="700">SSH server</text><text x="360" y="438" font-size="11" class="soft" text-anchor="middle">connects out for you</text><rect class="fillsurf box" x="570" y="396" width="136" height="56" rx="8"/><text x="638" y="420" font-size="12.5" text-anchor="middle" font-weight="700">Any website</text><text x="638" y="438" font-size="11" class="soft" text-anchor="middle">sees the server’s IP</text><rect class="fillacc" x="152" y="417" width="138" height="14" rx="7"/><text x="221" y="428" font-size="10.5" class="accent" text-anchor="middle" font-weight="700">encrypted SSH</text><line class="ln sfaint dash" x1="430" y1="424" x2="568" y2="424"/><text x="499" y="416" font-size="10.5" class="faint" text-anchor="middle">normal connection</text><line class="ln sacc" x1="30" y1="466" x2="690" y2="466" marker-end="url(#n8a)"/><rect class="fillwarn boxw" x="14" y="370" width="170" height="20" rx="10"/><text x="99.0" y="384" font-size="11" class="warn mn" text-anchor="middle" font-weight="700">listens 127.0.0.1:1080</text><text x="360" y="484" font-size="11.5" class="soft" text-anchor="middle">One local SOCKS5 port; the server makes the connections on your behalf.</text>
</svg>
</div>
<figcaption>The three forwarding types. The highlighted tag marks where the listening port opens, and the arrow shows which way new connections travel.</figcaption>
</figure>

```
ssh -N -L 8080:10.0.0.5:80 user@jump.example
ssh -N -R 9000:localhost:3000 user@server.example
ssh -N -D 1080 user@server.example
ssh -J bastion.example user@10.0.0.5
```

A remote forward listens only on the server's loopback by default; `GatewayPorts` controls that. In `~/.ssh/config`:

```
Host lab
    HostName 10.0.0.5
    User user
    ProxyJump bastion.example
    IdentityFile ~/.ssh/id_ed25519
    LocalForward 8080 localhost:80
```

`-N` forwards without running a command, `-f` goes to the background, `-C` compresses and `-v` shows what is happening.

<div class="callout security">
<p><b>For defenders and attackers.</b> Tunnels slip past filters that check only the outer connection, and attackers use them to move around and to take data out (ATT&CK T1572). Restrict <code>AllowTcpForwarding</code>, <code>GatewayPorts</code> and <code>DisableForwarding</code> on servers, use keys rather than passwords, limit who can log in and watch for unusual long sessions. OpenSSH 10.0 (April 2025) made a hybrid post-quantum key exchange the default and removed DSA support, so keep clients and servers current.</p>
</div>

## Obfuscation

<div class="def">
<b>Traffic obfuscation</b>
<p>Encryption hides what is inside a message. Obfuscation tries to hide what kind of traffic it is. Some people use it to get around censorship; attackers use the same ideas to make malware look ordinary.</p>
</div>

<div class="tw" tabindex="0" role="region" aria-label="Table: Technique, Idea, Where it appears">

| Technique                                | Idea                                                                                           | Where it appears                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Pluggable transports                     | A separate layer that disguises a connection so that it does not look like the tool it carries | Tor bridges (check the current list in Tor Browser)          |
| Using port 443 and real TLS              | Blend into ordinary HTTPS, which is rarely blocked                                             | OpenVPN over TCP 443, many proxies and C2 tools              |
| Domain fronting                          | Show one name to the network and request another inside the encrypted connection               | Largely closed by major CDNs (see Content delivery networks) |
| Tunnelling inside another protocol       | Carry data inside DNS, HTTP, ICMP or WebSockets                                                | DNS tunnelling, SSH over HTTPS                               |
| Traffic padding and shaping              | Change packet sizes and timing so patterns do not stand out                                    | Some VPN "stealth" modes                                     |
| Encrypted DNS and encrypted client hello | Hide the names you look up and visit from the local network                                    | DoH, DoT, ECH in browsers and resolvers                      |
| Encoding and packing                     | Disguise files or commands so scanners do not match them                                       | Malware (base64, packers) and red-team tools                 |

</div>

Defenders still look at behaviour such as regular timing and unusual uploads, at TLS fingerprints such as JA3 and JA4, at DNS patterns, at new or odd certificates and domains, and at the process on the computer that made the connection.
<div class="callout tip">
<p><b>Obfuscation is not anonymity.</b> Making traffic hard to classify does not make it hard to attribute. A disguised connection to a server registered with your own details still leads back to you.</p>
</div>

<div class="callout security">
<p><b>Only on networks you may use.</b> Bypassing a school, workplace or national filter may break policy or law even when the technique is simple.</p>
</div>

## Who can see what

This assumes the site uses HTTPS unless stated.

<div class="tw" tabindex="0" role="region" aria-label="Table: Setup, Your ISP / local network sees, The website sees, A middle party sees, Main weakness">

| Setup                 | Your ISP / local network sees                                                             | The website sees                                                      | A middle party sees                                      | Main weakness                             |
| --------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------- |
| Direct, HTTPS         | The sites you visit (name lookups and server names), when, and how much; not the content  | Your real address                                                     | None                                                     | Your ISP has a full list of sites visited |
| Direct, plain HTTP    | Everything, including content                                                             | Your real address                                                     | None                                                     | Never use for anything personal           |
| VPN                   | That you use a VPN, and how much data                                                     | The VPN server's address                                              | The VPN provider sees the sites you visit                | Trust moves to the provider; leaks        |
| HTTP or SOCKS proxy   | A connection to the proxy (the traffic itself is clear unless something else encrypts it) | The proxy's address                                                   | The proxy operator sees destinations                     | No encryption by itself                   |
| Tor Browser           | That you use Tor or a bridge                                                              | The exit relay's address                                              | Entry knows you; exit knows the site; neither knows both | Correlation, behaviour, speed             |
| I2P                   | Encrypted traffic to other I2P routers                                                    | For `.i2p` sites: no address; for clearnet via outproxy: the outproxy | Each hop sees only its neighbours                        | Smaller network; clearnet access is weak  |
| SSH SOCKS tunnel (-D) | An encrypted SSH session to your server                                                   | The server's address                                                  | The server's owner sees the sites you visit              | You must trust and secure the server      |
| Site behind a CDN     | A connection to the CDN                                                                   | The site's response (the CDN holds the real server's address)         | The CDN sees the plain traffic                           | Concentration of trust in the CDN         |

</div>

<div class="tw" tabindex="0" role="region" aria-label="Table: I want to..., Reasonable choice, Remember">

| I want to...                           | Reasonable choice                                | Remember                                                      |
| -------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------- |
| Use café or hotel Wi-Fi safely         | A VPN you trust, or WireGuard to your own server | HTTPS already protects content; the VPN hides the rest        |
| Hide my address from the site I browse | Tor Browser                                      | Do not log in to accounts that name you                       |
| Reach my home server or lab            | WireGuard or SSH                                 | Expose nothing else to the internet                           |
| Reach an internal service once         | SSH local forward (-L)                           | Close the tunnel when done                                    |
| Test or inspect a web app              | Burp Suite or OWASP ZAP                          | Only on systems you are authorised to test                    |
| Run a service inside a private network | I2P or a Tor onion service                       | Keep the server patched; hiding its address is not protection |
| Speed up and shield my own website     | A CDN in front of the origin                     | Hide the origin address and restrict access to the CDN        |

</div>

<figure>
<div class="figscroll" tabindex="0" role="region" aria-label="Diagram, scrolls sideways: Scatter plot of speed against protection for direct connection">
<svg class="diagram wide" viewBox="0 0 720 316" role="img" aria-label="Scatter plot of speed against protection for direct connection, proxy, VPN, SSH tunnel, Tor and I2P.">
<rect class="fillsurf box" x="70" y="20" width="630" height="260" rx="6"/><line class="grid" x1="227.5" y1="20" x2="227.5" y2="280"/><line class="grid" x1="70" y1="85.0" x2="700" y2="85.0"/><line class="grid" x1="385.0" y1="20" x2="385.0" y2="280"/><line class="grid" x1="70" y1="150.0" x2="700" y2="150.0"/><line class="grid" x1="542.5" y1="20" x2="542.5" y2="280"/><line class="grid" x1="70" y1="215.0" x2="700" y2="215.0"/><circle class="faint" cx="655.9" cy="264.4" r="7"/><text x="642.9" y="268.9" font-size="13" text-anchor="end" font-weight="700">Direct connection</text><circle class="accfill" cx="599.2" cy="228.0" r="7"/><text x="586.1999999999999" y="232.5" font-size="13" text-anchor="end" font-weight="700">HTTP / SOCKS proxy</text><circle class="accfill" cx="542.5" cy="186.4" r="7"/><text x="529.5" y="190.9" font-size="13" text-anchor="end" font-weight="700">VPN</text><circle class="accfill" cx="485.8" cy="209.8" r="7"/><text x="472.8" y="214.3" font-size="13" text-anchor="end" font-weight="700">SSH tunnel to your own server</text><circle class="good" cx="284.2" cy="56.4" r="7"/><text x="297.20000000000005" y="60.900000000000006" font-size="13" font-weight="700">Tor</text><circle class="good" cx="196.0" cy="92.8" r="7"/><text x="209.0" y="97.30000000000001" font-size="13" font-weight="700">I2P</text><text x="385.0" y="302" font-size="12.5" class="soft" text-anchor="middle" font-weight="700">Speed and convenience →</text><text transform="rotate(-90 22 150.0)" x="22" y="150.0" font-size="12.5" font-weight="700" text-anchor="middle" class="soft">Protection from being linked to you →</text><text x="80" y="38" font-size="11.5" class="faint">Slower, stronger</text>
</svg>
</div>
<figcaption>Positions are judgement, not measurements. The point is the trade-off: more protection usually costs speed, and none of these protects you if you log in to your own accounts or reuse identifying habits.</figcaption>
</figure>

Decide who you are hiding from before choosing a tool, keep anonymous and named identities apart and keep everything updated.
