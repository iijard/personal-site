---

title: SIEM Guide
summary: What a SIEM does, how to compare platforms, which ones to learn, and a small way to practise at home.
audience: New analysts and home lab builders who want to understand and try a SIEM.
color: purple
step: 2
order: 3
updated: 2026-12-06
sources:

- title: "Microsoft Learn: What is Microsoft Sentinel SIEM, including the Azure portal retirement date"
  url: https://learn.microsoft.com/en-us/azure/sentinel/overview
- title: "Microsoft: What is new in Sentinel at Ignite 2026"
  url: https://techcommunity.microsoft.com/blog/microsoftsentinelblog/ignite-2026-whats-new-in-microsoft-sentinel/4571174
- title: "Microsoft Learn: Kusto Query Language"
  url: https://learn.microsoft.com/en-us/kusto/query/
- title: "Cisco: Cisco completes acquisition of Splunk"
  url: https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2024/m03/cisco-completes-acquisition-of-splunk.html
- title: "Elastic: Elastic Security documentation"
  url: https://www.elastic.co/docs/solutions/security
- title: "Elastic: ES|QL reference"
  url: https://www.elastic.co/docs/reference/query-languages/esql
- title: "Elastic: start-local script"
  url: https://github.com/elastic/start-local
- title: "Wazuh: Getting started"
  url: https://documentation.wazuh.com/current/getting-started/index.html
- title: "SecurityWeek: Palo Alto Networks acquires QRadar SaaS assets"
  url: https://www.securityweek.com/palo-alto-networks-teams-up-with-ibm-acquires-qradar-saas-assets/amp/
- title: "Forrester: IBM surrenders SIEM while Palo Alto Networks tries to gain ground"
  url: https://www.forrester.com/blogs/ibm-surrenders-siem-while-panw-tries-to-gain-ground-on-tech-titans
- title: "Google Cloud: Agentic SOC"
  url: https://cloud.google.com/solutions/security/agentic-soc
- title: "Google SecOps documentation: Threat Hunt agent"
  url: https://docs.cloud.google.com/chronicle/docs/detection/threat-hunt-agent
- title: "CrowdStrike: Falcon Next-Gen SIEM and the 2026 Gartner Magic Quadrant"
  url: https://www.crowdstrike.com/en-us/blog/crowdstrike-named-leader-2026-gartner-mq-siem/
- title: "Palo Alto Networks: Cortex XSIAM"
  url: https://www.paloaltonetworks.com/cortex/cortex-xsiam
- title: "Sophos: Next-Gen SIEM"
  url: https://www.sophos.com/en-us/products/next-gen-siem
- title: "Exabeam: New-Scale Fusion platform"
  url: https://www.exabeam.com/platform/exabeam-new-scale-fusion-security-operations-platform/
- title: "RunReveal"
  url: https://runreveal.com
- title: "Sumo Logic"
  url: https://www.sumologic.com/
- title: "NIST SP 800-92: Guide to Computer Security Log Management"
  url: https://csrc.nist.gov/pubs/sp/800/92/final
- title: "SigmaHQ: Sigma rule format and rules"
  url: https://github.com/SigmaHQ/sigma
- title: "Red Canary: Atomic Red Team"
  url: https://github.com/redcanaryco/atomic-red-team
- title: "MITRE ATT&CK"
  url: https://attack.mitre.org/

---

<div class="callout tip">
<p><b>Vendor claims.</b> Vendor descriptions in this guide come from each vendor's own pages. Treat them as claims until you have tested them. Products and dates change quickly, so confirm details before you rely on them.</p>
</div>

## What a SIEM does

<div class="def">
<b>SIEM</b>
<p>A SIEM (security information and event management) system collects logs from the things you run, turns them into one common format, looks for patterns that mean trouble, and keeps the history so you can investigate afterwards. It is where an analyst sits to answer one question: what is happening on our systems, and is any of it an attack?</p>
</div>

<figure>
<div class="flow">
<div><b>1. Collect</b><span>Agents, syslog and cloud connectors pull logs from endpoints, firewalls, identity systems and cloud services.</span></div>
<div><b>2. Normalise</b><span>Parsers rename fields so every source says &ldquo;user&rdquo;, &ldquo;source address&rdquo; and &ldquo;time&rdquo; the same way.</span></div>
<div><b>3. Detect</b><span>Rules and models connect events. Ten failed sign-ins followed by a success is one story, not eleven lines.</span></div>
<div><b>4. Investigate</b><span>An analyst searches the stored logs, builds a timeline and decides what is real.</span></div>
<div><b>5. Respond</b><span>Block, isolate, reset a password or close the alert, often with an automated playbook.</span></div>
</div>
<figcaption>The life of a log line in a SIEM, from the source to a decision.</figcaption>
</figure>

## Terms you will meet

<div class="terms">
<div><b>Log or event</b><span>One recorded fact, such as a sign-in, a blocked connection or a process start.</span></div>
<div><b>Parser</b><span>The rule that splits a raw log line into named fields.</span></div>
<div><b>Detection rule</b><span>A saved search or piece of logic that raises an alert when it matches.</span></div>
<div><b>Use case</b><span>A threat you want to catch, such as password spraying, with the rule and data for it.</span></div>
<div><b>UEBA</b><span>User and entity behaviour analytics, which flags activity that is odd for that account or device.</span></div>
<div><b>SOAR</b><span>Security orchestration, automation and response, meaning playbooks that act on alerts.</span></div>
<div><b>EDR and XDR</b><span>Endpoint detection and response, and its wider cousin that adds email, identity and cloud.</span></div>
<div><b>Data lake</b><span>Large, cheaper storage for raw logs, searched when needed.</span></div>
<div><b>Retention</b><span>How long logs are kept, often set by compliance rules.</span></div>
<div><b>MITRE ATT&CK</b><span>A public catalogue of attacker techniques that detections are mapped to.</span></div>
</div>

<div class="callout tip">
<p><b>SIEM, XDR and SOAR overlap.</b> Vendors often sell them as one platform. Underneath, the job is the same: collect, detect, investigate, respond.</p>
</div>

## Four capabilities to compare

Brand names change every few years. These four are what to compare, and what to ask about in any demo.

<div class="tw" tabindex="0" role="region" aria-label="Table: Capability, What it means, What to check">

| Capability                           | What it means                                                                 | What to check                                                                                     |
| ------------------------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Collection and normalisation         | One search works across every source.                                         | How many ready-made connectors exist, and how hard it is to write a parser for an unusual source. |
| Real-time monitoring and correlation | Related events are connected quickly to spot attacks with several stages.     | Whether a rule can span several sources and a time window, and how late an alert can be.          |
| Prioritisation and automation        | High-risk alerts rise to the top and feed response workflows.                 | Whether it groups alerts into cases, scores risk and automates the dull steps.                    |
| Compliance reporting and forensics   | Reports for audits, and historical search to trace a root cause months later. | Retention length, the cost of keeping old logs and how fast an old search returns.                |

</div>

## Older and newer designs

<div class="tw" tabindex="0" role="region" aria-label="Table: Feature, Older SIEM, Newer SIEM">

| Feature  | Older SIEM                              | Newer SIEM                                                    |
| -------- | --------------------------------------- | ------------------------------------------------------------- |
| Shape    | A standalone log collector.             | Often combines SIEM with SOAR, UEBA and XDR.                  |
| Storage  | Pricing driven by how much you send.    | Often built on a data lake that stores raw logs more cheaply. |
| Response | Manual rule tuning and fixed playbooks. | Advertises AI agents that triage alerts.                      |

</div>

<div class="callout security">
<p><b>Read &ldquo;agentic AI&rdquo; as a claim to test.</b> Figures such as &ldquo;99% less noise&rdquo; are the vendor's own. In a trial, measure it on your own data: how many alerts there were, how many were false and how long the first look took.</p>
</div>

## Widely used platforms

These names come up often in job adverts and large organisations. Which is "most used" is a judgement, so look at current postings where you are.

<div class="tw" tabindex="0" role="region" aria-label="Table: Platform, What it is, Detail worth knowing">

| Platform           | What it is                                                                                          | Detail worth knowing                                                                                                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Splunk             | Scales well and is deeply customisable, with its own query language, SPL.                           | Cisco completed its purchase of Splunk in 2024. Expect cost and a learning curve.                                                                                                                              |
| Microsoft Sentinel | A cloud SIEM that suits organisations already using Microsoft and Azure. Its query language is KQL. | After 31 March 2027 it is no longer supported in the Azure portal and is available only in the Microsoft Defender portal.                                                                                      |
| Elastic Security   | Search and detection built on the Elastic Stack.                                                    | Self-hosting means you run and tune it yourself.                                                                                                                                                               |
| IBM QRadar         | A long-standing enterprise SIEM.                                                                    | Palo Alto Networks agreed to buy the QRadar SaaS assets. Forrester expects QRadar SaaS to be wound down, with customers moving to Cortex XSIAM or another product, and on-premises customers having more time. |
| Sumo Logic         | Cloud-based log analytics and security.                                                             | Confirm current licensing and free-tier limits on its own site.                                                                                                                                                |

</div>

## Newer platforms

<div class="tw" tabindex="0" role="region" aria-label="Table: Platform, What it is, Detail worth knowing">

| Platform                         | What it is                                                                                                                       | Detail worth knowing                                                                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Google Security Operations       | Google Cloud's detection and response platform, with AI agents for triage, threat hunting and detection work.                    | Google's documentation described the threat hunting agent as a public preview for Enterprise Plus customers when checked.                            |
| CrowdStrike Falcon Next-Gen SIEM | Combines CrowdStrike's own endpoint, cloud and identity data with third-party data.                                              | CrowdStrike says its native data comes in at no added ingest cost, and that storage costs can fall by up to 50%, a projection from its own analysis. |
| Palo Alto Networks Cortex XSIAM  | Designed to replace a separate SIEM by combining SIEM, SOAR, endpoint, network and cloud detection.                              | The response time and noise reductions it advertises are its own figures.                                                                            |
| Microsoft's integrated SOC       | Offered from 17 November 2026 as an opt-in for existing Sentinel customers with Microsoft 365 E5, E7 or Defender Suite licences. | Comes with a built-in data lake.                                                                                                                     |
| Sophos Next-Gen SIEM             | An add-on to Sophos XDR and MDR that takes in third-party data.                                                                  | Sophos lists 13 months of retention as standard, with longer options up to 10 years.                                                                 |
| Exabeam New-Scale                | A cloud SIEM that Exabeam combines with behaviour analytics and risk scoring in its New-Scale Fusion platform.                   | Check which parts need the wider platform.                                                                                                           |
| RunReveal                        | A SIEM built around a security data lake with SQL-powered dashboards, positioned as simpler and cheaper than older products.     | Confirm how it is hosted before planning around it.                                                                                                  |

</div>

<div class="callout good">
<p><b>The industry keeps consolidating.</b> Learn the ideas (normalisation, correlation, querying and detection logic) so they carry over when a product is renamed or sold.</p>
</div>

## What to learn, and what to run at home

This order balances what employers tend to list with what you can try without buying anything. It is a judgement, not a vendor ranking.

<div class="tw" tabindex="0" role="region" aria-label="Table: Rank, Platform, Why, At home?">

| Rank | Platform                                                          | Why                                                      | At home?                                                                                    |
| ---- | ----------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 1    | Microsoft Sentinel                                                | KQL is used across Microsoft's security tools.           | A cloud service: practise with a trial or Microsoft's training and check the current terms. |
| 2    | Splunk                                                            | SPL is a skill employers often name.                     | Free and trial editions have limits, so check the current daily ingest cap.                 |
| 3    | Elastic Security                                                  | A good way to learn how a SIEM is put together.          | Free to self-host at its basic tier.                                                        |
| 4    | Wazuh                                                             | A quick way to stand up a SIEM with endpoint monitoring. | Free and open source, with agents for common operating systems.                             |
| 5    | Commercial platforms such as CrowdStrike, Google SecOps and XSIAM | The ideas carry over from the tools above.               | You cannot self-host them, so learn from vendor training and demos.                         |

</div>

Check each project's licence and which features need a paid tier before you build on it.

## Trying Elastic Security at home

1. **Pick a host** with Docker or Podman. Allow at least 8 GB of memory for the stack, more for comfort. Keep it apart from machines you use for attack practice.
2. **Start it quickly** with Elastic's `start-local` script, which runs Elasticsearch and Kibana in containers. Download it and read it before you run it. Elastic says it is for local testing only: HTTPS is off and the services listen only on the local machine. It starts with a one-month trial of all features, then drops to the free basic licence.
3. **Open the Security app** in Kibana and turn on some prebuilt detection rules.
4. **Add log sources one at a time**, for example a firewall by syslog and then one test computer with the Elastic Agent. Check that each one arrives before adding the next. Sources on other machines need a proper installation, not the local test script.
5. **Generate something to detect.** Run a safe test from Atomic Red Team on a lab machine you own and confirm that a rule fires.
6. **Write one rule yourself**, starting from the failed sign-in search below.
7. **Keep it small and private.** Do not expose Kibana or Elasticsearch to the internet. If you need remote access, use a VPN, and back up the configuration.

Logs hold usernames, addresses and file paths. Protect the SIEM accordingly, use a strong password and remove real details from screenshots before sharing them.

## One question in three query languages

Each of these looks for accounts with many failed Windows sign-ins. The logic is the same, but each tool names the fields differently, and your index and field names may differ from these. Run a simple search first to see what your data calls them.

Microsoft Sentinel (KQL):

```
SecurityEvent
| where EventID == 4625
| summarize failures = count() by Account, IpAddress
| where failures > 10
```

Splunk (SPL):

```
index=wineventlog EventCode=4625
| stats count by Account_Name, src_ip
| where count > 10
```

Elastic (ES|QL):

```
FROM logs-*
| WHERE event.code == "4625"
| STATS failures = COUNT(*) BY user.name, source.ip
| WHERE failures > 10
```

## Skills to practise

<div class="tw" tabindex="0" role="region" aria-label="Table: Skill, Free way to practise">

| Skill                 | Free way to practise                                                                           |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| Queries               | Learn KQL, SPL or ES\|QL from each vendor's documentation and training.                        |
| Detection engineering | Write a rule, trigger it with a safe test, then tune out false positives.                      |
| Sigma                 | A vendor-neutral rule format. Convert one rule to two query languages and compare the results. |
| ATT&CK mapping        | Tag each rule with a technique and note the gaps.                                              |
| Log parsing           | Pick a source with no connector, write a parser and check the fields.                          |
| Triage and timelines  | Work through a sample incident and write a short report.                                       |
| Threat hunting        | Form a hypothesis, search for it and record the result either way.                             |

</div>

## Choosing a SIEM

1. **Data first.** List your log sources. A SIEM is only as good as what you feed it.
2. **Connectors.** Check that your five most important sources are covered.
3. **Cost model.** Find out whether it charges by data volume, device, user or a flat fee, and estimate your daily volume.
4. **Retention.** Decide how long you must keep logs and what that costs.
5. **Query language.** Write the failed sign-in search and see how it feels.
6. **Detections.** Look at the ready-made rules, check how they map to ATT&CK and fire one with a safe test.
7. **Automation.** Try the AI and playbook features on your own alerts, not the demo data.
8. **Exit plan.** Ask how you would export your data and rules.

## When it does not work

<div class="tw" tabindex="0" role="region" aria-label="Table: Symptom, Likely cause and first check">

| Symptom                               | Likely cause and first check                                                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| No logs arrive                        | The agent is not running, a firewall is blocking it or the address is wrong. Check the agent status, then send a test event. |
| Logs arrive but searches find nothing | Wrong index or time range, or fields not parsed. Search the raw text over a wider range.                                     |
| Hundreds of alerts a day              | The rules are too broad. Tune one noisy rule at a time and record why.                                                       |
| A rule never fires                    | Field names differ or the data is not normalised. Compare the rule with a real event.                                        |
| Disk or memory fills up               | More data than planned, or retention too long. Check the volume from each source and drop the low-value logs.                |

</div>
