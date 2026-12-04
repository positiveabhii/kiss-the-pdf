import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** Tool definitions (full SEO copy) for webdev/net, category "Developer". */
export const netDefinitions: ToolDefinition[] = [
  {
    id: "subnet-calculator",
    name: "Subnet Calculator",
    description: "IPv4 CIDR details, subnet splitting, VLSM and IP range to CIDR.",
    category: "Developer",
    href: "/subnet-calculator",
    icon: "Network",
    status: "implemented",
    seoTitle: "Subnet Calculator: IPv4 CIDR Calculator Online",
    seoDescription:
      "Free IPv4 subnet calculator: network, broadcast, host range, mask and wildcard for any CIDR, plus subnet splitting, VLSM and range to CIDR. Runs locally.",
    keywords: [
      "subnet calculator",
      "ip subnet calculator",
      "cidr calculator",
      "ipv4 subnet calculator",
      "subnet mask calculator",
      "wildcard mask calculator",
      "how many hosts in a /24",
      "vlsm calculator",
      "network address calculator",
    ],
    seoH1: "IPv4 Subnet Calculator",
    seoH2s: ["How to Calculate a Subnet", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Type an address with its prefix, such as 10.0.0.5/22, or with a dotted mask like 10.0.0.5 255.255.252.0, and the calculator shows the network address, broadcast address, first and last usable host, usable and total host counts, subnet mask, wildcard mask for ACLs, IP class and whether the address is private (RFC 1918), carrier-grade NAT, loopback, link-local, documentation or public. A binary view highlights exactly which bits belong to the network and which to hosts, and a reference table lists every prefix from /0 to /32. Point-to-point /31 links (RFC 3021) and /32 host routes are handled correctly instead of reporting negative hosts. Switch to Split a network to divide a block into equal subnets by count or new prefix, or plan VLSM from a list of host requirements, then export the plan as CSV. IP range to CIDR turns any start and end address into the shortest list of CIDR blocks for firewall rules. Everything is calculated in your browser.",
    howTo: {
      name: "How to Calculate an IPv4 Subnet",
      description: "Get network, broadcast and host range from an address and prefix.",
      steps: [
        { name: "Enter the address", text: "Type the IP address with a /prefix or a subnet mask in the IP address field, or pick the prefix from the Prefix length list." },
        { name: "Read the results", text: "The network, broadcast, usable host range, masks and address type update as you type. The Binary panel shows network and host bits." },
        { name: "Split or convert", text: "Choose Split a network to divide the block by count, new prefix or host needs (VLSM), or IP range to CIDR to cover a start–end range." },
        { name: "Copy or export", text: "Copy any value with its copy button, or download subnet tables as CSV." },
      ],
    },
    faqs: [
      { question: "How many usable hosts are in a /24?", answer: "A /24 has 256 addresses (2^8). Two are reserved for the network and broadcast addresses, so 254 are usable. In general a prefix /n has 2^(32−n) addresses and 2^(32−n) − 2 usable hosts, except /31 (2 usable) and /32 (1)." },
      { question: "What is a wildcard mask?", answer: "A wildcard mask is the inverse of the subnet mask: every bit flipped. For 255.255.255.0 it is 0.0.0.255. Cisco ACLs and OSPF use it to say which bits must match (0) and which can be anything (1)." },
      { question: "How do I find the network and broadcast address?", answer: "The network address is the IP AND the subnet mask (host bits set to 0). The broadcast address is the network address OR the wildcard mask (host bits set to 1). For 192.168.10.37/26 that gives 192.168.10.0 and 192.168.10.63." },
      { question: "Why does a /31 have two usable hosts?", answer: "RFC 3021 lets point-to-point links use a /31 with no network or broadcast address, so both addresses go to the two routers. This saves half the space compared with a /30." },
      { question: "Which IPv4 ranges are private?", answer: "RFC 1918 reserves 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 for private networks. 100.64.0.0/10 is used for carrier-grade NAT, 127.0.0.0/8 is loopback and 169.254.0.0/16 is link-local. The calculator labels each of these." },
      { question: "What is VLSM?", answer: "Variable Length Subnet Masking gives each subnet only the size it needs. Choose Split a network, then Hosts (VLSM), list your subnets with host counts, and the tool allocates the largest first so the blocks stay aligned and nothing overlaps." },
    ],
    relatedTools: ["ipv6-calculator", "ip-address-converter", "chmod-calculator", "url-parser"],
  },
  {
    id: "ipv6-calculator",
    name: "IPv6 Calculator",
    description: "Compress, expand and subnet IPv6 addresses and prefixes.",
    category: "Developer",
    href: "/ipv6-calculator",
    icon: "Earth",
    status: "implemented",
    seoTitle: "IPv6 Subnet Calculator: Compress & Expand",
    seoDescription:
      "IPv6 calculator for prefixes and subnets: compress to RFC 5952 form, expand, find the network range, count /64s, list subnets and get ip6.arpa names. Free.",
    keywords: [
      "ipv6 calculator",
      "ipv6 subnet calculator",
      "ipv6 compress",
      "ipv6 expand",
      "ipv6 cidr calculator",
      "ipv6 prefix calculator",
      "how many /64 in a /48",
      "ipv6 reverse dns",
      "shorten ipv6 address",
    ],
    seoH1: "IPv6 Subnet Calculator",
    seoH2s: ["How to Use the IPv6 Calculator", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste any IPv6 address, in short or full form, optionally with a prefix such as 2001:db8:abcd:12::1/48, and the calculator validates it and gives you the canonical compressed form defined by RFC 5952, the fully expanded eight-group form, the network prefix, the first and last address in the range, the exact number of addresses and how many /64 subnets fit inside. It recognises the address type, including global unicast, unique local (fc00::/7), link-local (fe80::/10), multicast, loopback, documentation (2001:db8::/32), IPv4-mapped, NAT64, 6to4 and Teredo, and pulls out the embedded IPv4 address where there is one. Zone ids like %eth0 and bracketed URL forms are accepted. The subnet list splits your prefix into any longer prefix and pages through the results, so you can plan /48 to /56 or /64 allocations without a spreadsheet. The ip6.arpa reverse DNS name is ready to copy for PTR records. All maths uses exact 128-bit integers in your browser.",
    howTo: {
      name: "How to Calculate an IPv6 Prefix",
      description: "Compress, expand and subnet an IPv6 address.",
      steps: [
        { name: "Enter the address", text: "Type an IPv6 address in the IPv6 address field, with or without a /prefix, or click one of the examples." },
        { name: "Set the prefix", text: "Pick the prefix length if you didn't type one. The network, first and last address and counts update instantly." },
        { name: "Subnet it", text: "In the Subnets panel choose a longer prefix in Split into and page through the resulting subnets." },
        { name: "Copy", text: "Copy the compressed or expanded form, the reverse DNS name or a page of subnets." },
      ],
    },
    faqs: [
      { question: "How do you compress an IPv6 address?", answer: "RFC 5952 says: drop leading zeros in each group, use lowercase hex, and replace the longest run of two or more all-zero groups with \"::\" (the first run if two are equally long). A single zero group stays as 0. So 2001:0db8:0000:0000:0000:0000:0002:0001 becomes 2001:db8::2:1." },
      { question: "How many /64 subnets are in a /48?", answer: "65,536. Each extra bit of prefix doubles the count, so a /48 holds 2^(64−48) = 2^16 /64 networks, and a /56 holds 256." },
      { question: "How many addresses are in a /64?", answer: "2^64, which is 18,446,744,073,709,551,616. That is why a /64 is the standard size for a single LAN segment: SLAAC needs 64 bits for the interface identifier." },
      { question: "What is the difference between ULA and link-local addresses?", answer: "Unique local addresses (fd00::/8 in practice, from fc00::/7) are routable inside your organisation but not on the internet, like private IPv4. Link-local addresses (fe80::/10) only work on one network segment and are configured automatically on every interface." },
      { question: "What is the ip6.arpa name used for?", answer: "Reverse DNS. It is the address's 32 hex nibbles in reverse order, separated by dots, followed by ip6.arpa. You create a PTR record at that name to map the address back to a hostname." },
    ],
    relatedTools: ["subnet-calculator", "ip-address-converter", "url-parser", "number-base-converter"],
  },
  {
    id: "ip-address-converter",
    name: "IP Address Converter",
    description: "Convert IPv4 between dotted, integer, hex, binary and octal.",
    category: "Developer",
    href: "/ip-address-converter",
    icon: "Binary",
    status: "implemented",
    seoTitle: "IP Address Converter: Decimal, Hex & Binary",
    seoDescription:
      "Convert IPv4 addresses between dotted decimal, 32-bit integer, hex, binary and octal. Detects the format, converts lists in bulk to CSV, free and private.",
    keywords: [
      "ip address converter",
      "ip to decimal",
      "ip to integer",
      "ip to binary",
      "ip to hex",
      "decimal to ip",
      "integer to ip address",
      "convert ip address to number",
    ],
    seoH1: "IP Address Converter",
    seoH2s: ["How to Convert an IP Address", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Databases, log files and firewall exports often store IPv4 addresses as a single number, a hex string or raw bits, and you need to see the familiar dotted form, or the reverse. Paste an address in any of these notations and the converter works out which one it is, then shows it as dotted decimal, an unsigned 32-bit integer, hex (0xC0A80001), dotted hex, binary in one string or in four octets, octal, dotted octal, an IPv4-mapped IPv6 address and the in-addr.arpa name used for reverse DNS. Put several addresses on separate lines and you get a table instead, which you can download as CSV for a spreadsheet or an import job. Inputs with leading zeros, like 010.0.0.1, are flagged because some systems quietly read them as octal and point to a different host. Invalid lines are listed with the reason instead of being skipped. Nothing is sent anywhere: the conversion is plain arithmetic done in your browser.",
    howTo: {
      name: "How to Convert an IP Address",
      description: "Turn an IPv4 address into any notation.",
      steps: [
        { name: "Paste addresses", text: "Type or paste one IPv4 address per line in the IP addresses box, in any notation, or click Sample." },
        { name: "Check the detected format", text: "For one address you see the detected format and every conversion. For several you get a table." },
        { name: "Copy or export", text: "Copy any single value, or download the table as CSV." },
      ],
    },
    faqs: [
      { question: "How do I convert an IP address to a number?", answer: "Multiply each octet by its place value and add them: a × 16,777,216 + b × 65,536 + c × 256 + d. For 192.168.0.1 that is 3,221,225,472 + 11,010,048 + 0 + 1 = 3,232,235,521." },
      { question: "How do I convert a number back to an IP address?", answer: "Take the number apart in base 256: the first octet is n ÷ 16,777,216 (rounded down), then repeat with the remainder for 65,536 and 256; the last remainder is the fourth octet. Paste the integer here to do it instantly." },
      { question: "Why store IP addresses as integers?", answer: "An unsigned 32-bit integer takes 4 bytes instead of up to 15 characters, sorts in network order and makes range checks (BETWEEN start AND end) fast. MySQL's INET_ATON and INET_NTOA do the same conversion." },
      { question: "Why is 010.0.0.1 flagged?", answer: "Some parsers, including inet_aton used by ping on many systems, treat a leading 0 as octal, so 010 means 8 and the address becomes 8.0.0.1. Others read it as decimal 10. Avoid leading zeros to stay unambiguous." },
      { question: "What is an IPv4-mapped IPv6 address?", answer: "It is how a dual-stack system represents an IPv4 address inside IPv6: ::ffff: followed by the IPv4 address, for example ::ffff:192.168.0.1 (or ::ffff:c0a8:1 in hex)." },
    ],
    relatedTools: ["subnet-calculator", "ipv6-calculator", "number-base-converter", "hex-viewer"],
  },
  {
    id: "chmod-calculator",
    name: "Chmod Calculator",
    description: "Linux file permissions: checkboxes, octal, symbolic and umask.",
    category: "Developer",
    href: "/chmod-calculator",
    icon: "FileLock2",
    status: "implemented",
    seoTitle: "Chmod Calculator: Linux Permissions Online",
    seoDescription:
      "Free chmod calculator: tick permissions to get octal (755) and symbolic (rwxr-xr-x) modes, apply u+x style changes, check umask and copy the chmod command.",
    keywords: [
      "chmod calculator",
      "chmod 755",
      "linux permissions calculator",
      "unix permissions calculator",
      "chmod 644 meaning",
      "octal permissions",
      "rwxr-xr-x",
      "umask calculator",
      "file permissions converter",
    ],
    seoH1: "Chmod Calculator",
    seoH2s: ["How to Calculate chmod Permissions", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Work out Linux and macOS file permissions without counting bits in your head. Tick read, write and execute for the owner, group and others and the calculator shows the octal mode (755), the symbolic form (rwxr-xr-x) and a plain-English explanation of who can do what. It works in both directions: type an octal mode or a symbolic string from ls -l and the checkboxes follow. Setuid, setgid and the sticky bit are supported, with the s, S, t and T letters shown exactly as ls prints them. To change a mode the way the chmod command does, type an expression such as u+x,go-w or a=r and apply it to the current permissions; capital X follows the directory setting. Presets cover the common cases (644, 755, 600, 700, 400, 1777) and 777 is flagged as world-writable. The umask section shows the default permissions new files and directories will get. Copy a ready chmod command in octal or symbolic form, with notes on safe recursive changes. Optionally, describe who needs access and AI suggests the mode with your own key.",
    howTo: {
      name: "How to Calculate chmod Permissions",
      description: "Build a permission mode and copy the chmod command.",
      steps: [
        { name: "Set permissions", text: "Tick Read, Write and Execute for Owner, Group and Others, pick a preset, or type an Octal or Symbolic value." },
        { name: "Apply a change", text: "Optionally type an expression like u+x,go-w in Apply symbolic change and press Apply." },
        { name: "Choose the target", text: "Under Command pick File or Directory, tick Recursive if needed and enter the path." },
        { name: "Copy the command", text: "Copy the chmod command in octal or symbolic form and run it in your terminal." },
      ],
    },
    faqs: [
      { question: "What does chmod 755 mean?", answer: "7 for the owner (read 4 + write 2 + execute 1), 5 for the group (read 4 + execute 1) and 5 for others. In symbolic form that is rwxr-xr-x: the owner can change the file, everyone else can read and run it. It is the usual mode for scripts and directories." },
      { question: "What is the difference between 644 and 755?", answer: "644 (rw-r--r--) has no execute bits, which suits ordinary files such as HTML, images and config. 755 adds execute for everyone, which programs and scripts need to run and directories need so people can open them." },
      { question: "How are octal permissions calculated?", answer: "Each digit is the sum of read = 4, write = 2 and execute = 1 for one class: owner, group, others. An optional leading digit adds setuid = 4, setgid = 2 and sticky = 1, so 2775 is setgid plus 775." },
      { question: "Is chmod 777 safe?", answer: "Rarely. 777 lets every user on the system modify or replace the file, and on a web server that often leads to compromise. Give write access only to the owner or a specific group instead, for example 775 with the right group." },
      { question: "What does umask 022 do?", answer: "The umask removes permission bits from new files and directories. Files start from 666 and directories from 777, so umask 022 gives 644 for files and 755 for directories. Umask 077 gives 600 and 700, keeping new files private." },
      { question: "Can AI help me choose permissions?", answer: "Yes, optionally. Click AI on the Permissions panel and describe who needs to read, write or run the file or directory; the suggested mode is checked by the calculator, world-writable modes are flagged, and you apply it with one click. Only your description, and whether it is for a file or a directory, is sent. It uses the AI provider and key you connect in AI settings (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), and the request goes straight from your browser to that provider; KissThePDF has no server in between." },
    ],
    relatedTools: ["git-cheat-sheet", "gitignore-generator", "cron-expression-generator", "number-base-converter"],
  },
];

/** Preset pages of the tools above. */
export const netVariants: ToolVariant[] = [
  {
    slug: "cidr-splitter",
    baseToolId: "subnet-calculator",
    label: "CIDR splitter",
    toolProps: { mode: "split" },
    definition: {
      name: "CIDR Splitter",
      description: "Split an IPv4 CIDR block into equal subnets or VLSM subnets.",
      seoTitle: "CIDR Splitter: Split a Subnet into Subnets",
      seoDescription:
        "Split any IPv4 CIDR block into equal subnets by count or prefix, or plan VLSM from host counts. See every range and export the table as CSV. Free, in-browser.",
      keywords: ["cidr splitter", "split subnet", "subnet splitter", "divide network into subnets", "vlsm calculator", "split /24 into /26", "subnetting calculator"],
      seoH1: "CIDR Splitter",
      introParagraph:
        "Carving a VPC, a data-centre block or an office network into smaller pieces is easy to get wrong by hand: one overlapping range or misaligned boundary and routing breaks. Enter the block you have, for example 10.0.0.0/16, and choose how to divide it. Number of subnets splits it into equal parts, rounding up to the next power of two and telling you when it does. New prefix lists every /24 (or any longer prefix) inside the block. Hosts (VLSM) takes a list of names and host counts, such as Servers 100 and Office 50, and gives each one the smallest block that fits, placing the largest first so every subnet stays on a valid boundary; it also shows the spare addresses in each and how much of the parent is still free. Every row lists the CIDR, first and last usable host and broadcast address, and the whole plan downloads as CSV or copies as a CIDR list for Terraform or a firewall. It all runs locally in your browser.",
      howTo: {
        name: "How to Split a CIDR Block",
        description: "Divide an IPv4 network into subnets.",
        steps: [
          { name: "Enter the network", text: "Type the block in Network to split (CIDR), for example 10.0.0.0/16." },
          { name: "Pick a method", text: "Choose Number of subnets, New prefix or Hosts (VLSM) under Split by and fill in the value or list." },
          { name: "Export", text: "Review the subnet table, then download it as CSV or click Copy CIDR list." },
        ],
      },
      faqs: [
        { question: "How do I split a /24 into 4 subnets?", answer: "Four subnets need 2 extra bits (2^2 = 4), so each becomes a /26 with 64 addresses and 62 usable hosts: .0/26, .64/26, .128/26 and .192/26." },
        { question: "Why was my subnet count rounded up?", answer: "Equal subnets come from borrowing whole bits, so the count is always a power of two. Asking for 5 gives 8, because 2 bits only make 4. Use Hosts (VLSM) if you need subnets of different sizes." },
        { question: "How does VLSM allocation work here?", answer: "Each requirement gets the smallest prefix whose usable hosts cover it (a /31 for 2 hosts, a /32 for 1). Requirements are placed largest first from the start of the block, which keeps every subnet aligned and avoids gaps." },
        { question: "How many subnets of /26 fit in a /16?", answer: "2^(26−16) = 1,024. The table shows the first 4,096 rows of any split and the summary gives the full count." },
      ],
    },
  },
  {
    slug: "ip-range-to-cidr",
    baseToolId: "subnet-calculator",
    label: "Range to CIDR",
    toolProps: { mode: "range" },
    definition: {
      name: "IP Range to CIDR Converter",
      description: "Convert a start and end IPv4 address into the minimal list of CIDR blocks.",
      seoTitle: "IP Range to CIDR Converter (IPv4)",
      seoDescription:
        "Convert any IPv4 start–end range into the shortest list of CIDR blocks that covers it exactly. Copy the list for firewalls and allowlists. Free, no upload.",
      keywords: ["ip range to cidr", "ip range to cidr converter", "convert ip range to cidr", "range to subnet", "ip range to subnet mask", "cidr from ip range"],
      seoH1: "IP Range to CIDR Converter",
      introParagraph:
        "Firewalls, cloud security groups, nginx allow rules and most allowlists want CIDR notation, but ranges are often handed over as a start and an end address, such as 192.168.1.10 to 192.168.1.20 from a vendor or a DHCP pool. Most ranges do not line up with a single block, and rounding to a bigger block would let in addresses you never meant to allow. Enter the first and last address and the converter returns the smallest possible set of CIDR blocks that covers exactly that range and nothing outside it: here 192.168.1.10/31, 192.168.1.12/30, 192.168.1.16/30 and 192.168.1.20/32. Each block is listed with its first and last address and size, the full list copies with one click, and the table downloads as CSV. It handles every edge from a single address up to the entire 0.0.0.0/0 space. You can switch to the subnet details or splitter mode at any time, and nothing leaves your browser.",
      howTo: {
        name: "How to Convert an IP Range to CIDR",
        description: "Get the minimal CIDR list for a start–end range.",
        steps: [
          { name: "Enter the range", text: "Type the first address in Start IP and the last in End IP. Both are included." },
          { name: "Read the blocks", text: "The table lists the minimal CIDR blocks with their first and last addresses and sizes." },
          { name: "Copy", text: "Click Copy CIDR list for firewall rules or download the CSV." },
        ],
      },
      faqs: [
        { question: "Why does one range give several CIDR blocks?", answer: "A CIDR block must start on a multiple of its size, and its size is a power of two. A range that starts or ends off those boundaries has to be built from several smaller blocks to avoid including extra addresses." },
        { question: "Is the result the smallest possible list?", answer: "Yes. At each step the converter takes the largest aligned block that starts at the current address and still fits inside the range, which is the standard greedy method and gives the minimal set." },
        { question: "How do I convert a range like 10.0.0.0 to 10.0.255.255?", answer: "When the range starts on a boundary and spans a power of two, it is a single block: 10.0.0.0 to 10.0.255.255 is 65,536 addresses, which is 10.0.0.0/16." },
        { question: "Can I enter a single IP?", answer: "Yes. Use the same address for start and end and you get a /32." },
      ],
    },
  },
];
