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

<div class="callout tip">
<p><b>A memory aid.</b> From the top, the layers spell &ldquo;All People Seem To Need Data Processing&rdquo;: Application, Presentation, Session, Transport, Network, Data link, Physical.</p>
</div>

### Encapsulation

Each layer wraps the data in its own header, like envelopes inside envelopes:

<figure>
<div class="flow plain">
<div><b>Ethernet header</b><span>Local delivery, by MAC address</span></div>
<div><b>IP header</b><span>Source and destination address</span></div>
<div><b>TCP header</b><span>Ports, order and delivery</span></div>
<div><b>Application data</b><span>The request or reply itself</span></div>
<div><b>Ethernet trailer</b><span>A check that the frame arrived intact</span></div>
</div>
<figcaption>What one packet looks like on the wire, using Ethernet with IPv4 and TCP. Each layer wraps the one above it.</figcaption>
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
<div class="flow">
<div><b>Your device</b><span>Builds the request and looks up the name.</span></div>
<div><b>Router</b><span>Gateway out of your network. Ethernet or Wi-Fi gets the data this far.</span></div>
<div><b>The internet</b><span>Routers pass the packet on, hop by hop, using the IP address.</span></div>
<div><b>Web server</b><span>Answers over the same path in reverse.</span></div>
</div>
<figcaption>One request from your device to a server. Local delivery gets it to the router, IP gets it across the internet, and TCP and TLS make the connection reliable and private.</figcaption>
</figure>

<figure>
<div class="flow">
<div><b>1. SYN</b><span>The client says it wants to talk.</span></div>
<div><b>2. SYN-ACK</b><span>The server agrees and answers.</span></div>
<div><b>3. ACK</b><span>The client confirms. The connection is open.</span></div>
</div>
<figcaption>The TCP three-way handshake. Closing a connection uses FIN messages the same way.</figcaption>
</figure>

<figure>
<div class="flow">
<div><b>1. ClientHello</b><span>The client offers ciphers and a key share, and names the server. The name is visible unless Encrypted Client Hello is used.</span></div>
<div><b>2. ServerHello</b><span>The server picks a cipher and sends its key share. From here on the path sees only encrypted data.</span></div>
<div><b>3. Certificate and Finished</b><span>The server proves who it is, encrypted.</span></div>
<div><b>4. Client Finished</b><span>The client checks the certificate and both sides switch to the agreed keys.</span></div>
</div>
<figcaption>The TLS 1.3 handshake. Only the first two messages are readable on the path.</figcaption>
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
<div class="flow">
<div><b>1. Your device</b><span>Asks the resolver: where is example.com?</span></div>
<div><b>2. Root servers</b><span>Point the resolver to the servers for .com.</span></div>
<div><b>3. .com servers</b><span>Point it to the domain's own name server.</span></div>
<div><b>4. Name server</b><span>Gives the address. The resolver caches it and answers you.</span></div>
</div>
<figcaption>A DNS lookup with nothing cached. Most lookups are faster, because the resolver already knows part of the answer.</figcaption>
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
<div class="flow">
<div><b>You</b><span>Wrap the data in three layers of encryption.</span></div>
<div><b>Entry relay</b><span>Knows who you are. Peels the first layer.</span></div>
<div><b>Middle relay</b><span>Knows neither end. Peels the second layer.</span></div>
<div><b>Exit relay</b><span>Knows the destination. Peels the last layer.</span></div>
<div><b>Website</b><span>Sees only the exit relay.</span></div>
</div>
<figcaption>How Tor splits knowledge: each relay sees only its neighbours.</figcaption>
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
<div class="flow">
<div><b>Visitor</b><span>Looks up the site's name and gets the CDN's address.</span></div>
<div><b>CDN edge</b><span>Answers most requests from its cache and ends the TLS connection.</span></div>
<div><b>Origin server</b><span>Only asked on a cache miss. Its address stays hidden.</span></div>
</div>
<figcaption>A CDN edge answers most requests from its cache and goes back to the origin only on a miss.</figcaption>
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
<div class="flow">
<div><b>Your machine</b><span>Port 8080 on localhost.</span></div>
<div><b>SSH server</b><span>The encrypted tunnel ends here.</span></div>
<div><b>Internal service</b><span>10.0.0.5, port 80, seen from the server.</span></div>
</div>
<figcaption>A local forward: <code>-L 8080:10.0.0.5:80</code> makes your port 8080 lead to a service only the server can see.</figcaption>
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

Decide who you are hiding from before choosing a tool, keep anonymous and named identities apart and keep everything updated.
