import type { Scenario } from '../types'

// Ransomware spreads through the finance department after an attacker gets in over remote desktop.
// Topics: ransomware indicators, isolating hosts, exposed RDP, deleted shadow copies, lateral movement,
// the decision not to pay, rebuilding systems, offline backups, and each incident response step.
// Company, hosts, accounts and IPs are all made up (IPs are from the example ranges).
export const ransomware: Scenario = {
  id: 'ransomware',
  title: 'Ransomware Outbreak',
  summary: 'Files across the finance department are locked overnight. Contain it, find the cause and recover.',
  briefing:
    'You are the security analyst at Harbor Point Supply, a fictional distribution company with 200 staff. ' +
    'Staff work on company computers that save files to shared network drives. IT keeps a nightly backup on ' +
    'the network and a weekly backup that is stored offline. It is 7:40 a.m. on a Monday.',
  start: 'detect',
  steps: [
    {
      id: 'detect',
      phase: 'Detection',
      prompt:
        'The help desk gets three calls from the finance team. Nobody can open their files, and every folder ' +
        'has a new text file in it. What do you do first?',
      evidence: [
        'FIN-PC-07: Q3_Budget.xlsx -> Q3_Budget.xlsx.hpx-locked',
        'FIN-PC-07: Vendor_List.docx -> Vendor_List.docx.hpx-locked',
        'New file in every folder: README_RESTORE_FILES.txt',
        'README_RESTORE_FILES.txt: "Your files are encrypted. Pay 8 BTC within 72 hours to get the key."',
      ],
      choices: [
        {
          id: 'a',
          label: 'Treat it as a ransomware incident: start the incident response plan and alert the response team',
          next: 'isolate',
          points: 10,
          feedback:
            'Renamed files with a new extension and a ransom note in every folder are clear signs of ransomware. ' +
            'Starting the plan right away gets the right people working on it while it may still be spreading.',
        },
        {
          id: 'b',
          label: 'Tell the users to restart their computers and try again',
          next: 'spread',
          points: 0,
          feedback:
            'Harmful. Restarting does not undo encryption, and it wastes time while the ransomware keeps ' +
            'spreading. It can also wipe evidence that is only stored in memory.',
        },
        {
          id: 'c',
          label: 'Restore the locked files from last night\u2019s backup right away',
          next: 'spread',
          points: 3,
          feedback:
            'Restoring is part of the answer, but not yet. The ransomware is still running, so restored files ' +
            'get locked again, and you do not know yet whether the backup itself is safe.',
        },
      ],
    },
    {
      id: 'spread',
      phase: 'Detection',
      prompt:
        '9:30 a.m. Eleven more computers and the shared finance drive are now locked. Your manager asks what ' +
        'you are doing about it. What now?',
      evidence: ['Locked computers: 14', 'Shared drive \\\\FS01\\Finance: 6,212 files renamed to .hpx-locked'],
      choices: [
        {
          id: 'a',
          label: 'Declare a ransomware incident, start the response plan and begin isolating computers',
          next: 'isolate',
          points: 1,
          feedback:
            'Right call, but almost two hours late. Ransomware moves fast, and every minute it runs means ' +
            'more locked computers to rebuild.',
        },
        {
          id: 'b',
          label: 'Keep restoring files one computer at a time',
          next: 'isolate',
          points: 0,
          feedback:
            'The ransomware locks files faster than you can restore them. Your manager declares an incident ' +
            'and brings in the response team.',
        },
      ],
    },
    {
      id: 'isolate',
      phase: 'Containment',
      prompt: 'What is your first containment action for the infected computers?',
      choices: [
        {
          id: 'a',
          label: 'Disconnect them from the network but leave them powered on',
          next: 'analyze',
          points: 10,
          feedback:
            'Cutting the network connection (unplugging the cable, turning off Wi-Fi, or using the security ' +
            'tool\u2019s isolate button) stops the spread. Leaving the computers on keeps evidence in memory, ' +
            'such as running processes and sometimes the encryption key.',
        },
        {
          id: 'b',
          label: 'Shut down every infected computer',
          next: 'analyze',
          points: 4,
          feedback:
            'It may stop the encryption, but powering off erases everything in memory that could help the ' +
            'investigation. Isolating from the network stops the spread and keeps that evidence.',
        },
        {
          id: 'c',
          label: 'Turn off the internet connection for the whole company',
          next: 'analyze',
          points: 2,
          feedback:
            'Too broad, and not enough. Ransomware spreads across the internal network, so cutting the ' +
            'internet does not stop it, and it stops the whole company from working.',
        },
      ],
    },
    {
      id: 'analyze',
      phase: 'Analysis',
      prompt: 'The security logs show activity from the night before. What best explains how this started?',
      evidence: [
        'Sun 23:52  Remote Desktop sign-in SUCCESS  user=svc_backup  src=198.51.100.23 (external)',
        'Sun 23:58  svc_backup added to group: Domain Admins',
        'Mon 02:10  FIN-PC-07: vssadmin.exe delete shadows /all /quiet',
        'Mon 02:14  FIN-PC-07: file share connections to 14 computers',
      ],
      choices: [
        {
          id: 'a',
          label:
            'An attacker signed in over Remote Desktop with the svc_backup account, gave it admin rights, ' +
            'deleted the shadow copies, then spread to other computers',
          next: 'scope',
          points: 10,
          feedback:
            'Correct. Remote Desktop open to the internet is a common way in. Deleting shadow copies stops ' +
            'Windows from restoring older versions of files, and the share connections show the attacker ' +
            'moving across the network (lateral movement).',
        },
        {
          id: 'b',
          label: 'An employee opened a phishing attachment Monday morning',
          next: 'scope',
          points: 2,
          feedback:
            'Phishing is a common cause, but not this time. The logs show the attacker signed in from outside ' +
            'the company on Sunday night, before anyone was at work.',
        },
        {
          id: 'c',
          label: 'The backup software crashed and damaged the files',
          next: 'scope',
          points: 0,
          feedback:
            'This does not fit the evidence. A software crash would not leave a ransom note, rename files with a ' +
            'new extension, or give an account admin rights.',
        },
      ],
    },
    {
      id: 'scope',
      phase: 'Containment',
      prompt: 'The attacker used svc_backup, which now has admin rights. How do you shut them out?',
      choices: [
        {
          id: 'a',
          label:
            'Disable svc_backup, block Remote Desktop from the internet, reset admin passwords and check every ' +
            'server for the same sign-ins',
          next: 'ransom',
          points: 10,
          feedback:
            'This closes the way in and removes the access the attacker gave themselves. Checking other servers ' +
            'finds any other accounts or computers they touched.',
        },
        {
          id: 'b',
          label: 'Change the svc_backup password',
          next: 'ransom',
          points: 3,
          feedback:
            'A start, but an attacker with admin rights may have made other accounts, and Remote Desktop is ' +
            'still open to the internet for them to try again.',
        },
        {
          id: 'c',
          label: 'Leave Remote Desktop open, since the IT vendor uses it for support',
          next: 'reentry',
          points: 0,
          feedback:
            'Harmful. The way the attacker got in is still open. Vendors should connect through a VPN with ' +
            'multifactor authentication instead.',
        },
      ],
    },
    {
      id: 'reentry',
      phase: 'Containment',
      prompt:
        'Wednesday night, the attacker signs in over Remote Desktop again, using an admin account they ' +
        'created on Monday. What now?',
      evidence: ['Wed 22:41  Remote Desktop sign-in SUCCESS  user=helpdesk_tmp  src=198.51.100.23 (external)'],
      choices: [
        {
          id: 'a',
          label: 'Block Remote Desktop from the internet, remove every account the attacker made and reset admin passwords',
          next: 'ransom',
          points: 1,
          feedback:
            'Correct now, but the attacker had two more days of access. Always close the way in during containment.',
        },
        {
          id: 'b',
          label: 'Disable the new account only',
          next: 'ransom',
          points: 0,
          feedback:
            'Remote Desktop is still open, so they can try again. Your manager has the firewall team block it.',
        },
      ],
    },
    {
      id: 'ransom',
      phase: 'Analysis',
      prompt:
        'The CFO asks whether the company should just pay the 8 BTC so everyone can get back to work. What do ' +
        'you advise?',
      choices: [
        {
          id: 'a',
          label:
            'Advise against paying, bring in management and legal, report it to law enforcement and keep ' +
            'all the evidence',
          next: 'eradicate',
          points: 10,
          feedback:
            'Paying does not guarantee a working key, funds more attacks, and can mark the company as one that ' +
            'pays. Paying or not is a business decision for leadership and legal, and they may also have to ' +
            'report the incident. Keeping the evidence supports the investigation.',
        },
        {
          id: 'b',
          label: 'Pay right away, since it is the fastest way back to work',
          next: 'eradicate',
          points: 0,
          feedback:
            'Payment does not guarantee the key works or that the attacker is gone. The company also still ' +
            'has to rebuild and close the way in.',
        },
        {
          id: 'c',
          label: 'Try a free decryption tool on the original locked files',
          next: 'eradicate',
          points: 3,
          feedback:
            'Checking for a known decryptor is reasonable, but test it on copies, never the originals, since a ' +
            'failed attempt can destroy them. It also skips bringing in leadership and legal.',
        },
      ],
    },
    {
      id: 'eradicate',
      phase: 'Eradication',
      prompt: 'The attacker is shut out. How do you clean up the infected computers?',
      choices: [
        {
          id: 'a',
          label:
            'Wipe and reinstall them from a known-good image, install the latest patches and remove anything ' +
            'the attacker left',
          next: 'restore',
          points: 10,
          feedback:
            'Rebuilding from a clean image is the only way to be sure no malware or backdoor is left behind. ' +
            'Patching closes other holes the attacker could use.',
        },
        {
          id: 'b',
          label: 'Run an antivirus scan and put them back into use if it comes up clean',
          next: 'restore',
          points: 3,
          feedback:
            'A clean scan does not prove a computer is safe. Attackers often leave tools or backdoors that ' +
            'antivirus misses.',
        },
        {
          id: 'c',
          label: 'Delete the ransom notes and the locked files',
          next: 'restore',
          points: 0,
          feedback:
            'This removes what you can see, not the malware. The locked files may also be needed if a ' +
            'decryptor becomes available.',
        },
      ],
    },
    {
      id: 'restore',
      phase: 'Recovery',
      prompt: 'The computers are rebuilt. Which backup do you restore the files from?',
      evidence: [
        'Nightly backup on \\\\BACKUP01 (network): last run Mon 01:00, files now end in .hpx-locked',
        'Weekly offline backup: last run Sat 22:00, not connected to the network',
      ],
      choices: [
        {
          id: 'a',
          label:
            'Restore from Saturday\u2019s offline backup after scanning it, starting with the most important ' +
            'systems, and watch closely for signs of the attacker',
          next: 'lessons',
          points: 10,
          feedback:
            'The offline backup was out of the ransomware\u2019s reach. Scanning it first, restoring in order of ' +
            'importance and watching for the attacker returning is a safe way back to normal.',
        },
        {
          id: 'b',
          label: 'Restore from the nightly network backup because it is more recent',
          next: 'lessons',
          points: 0,
          feedback:
            'Look at the evidence again. The network backup was reachable from the infected computers, and its ' +
            'files were locked too.',
        },
        {
          id: 'c',
          label: 'Restore everything from the offline backup at once without checking it',
          next: 'lessons',
          points: 4,
          feedback:
            'The right backup, but restoring it all at once without scanning risks bringing the malware back, ' +
            'and the most important systems wait as long as everything else.',
        },
      ],
    },
    {
      id: 'lessons',
      phase: 'Lessons learned',
      prompt: 'Operations are back to normal. How do you close out the incident?',
      choices: [
        {
          id: 'a',
          label:
            'Hold a lessons-learned meeting and act on it: no Remote Desktop from the internet, least privilege ' +
            'for service accounts, tested offline backups, network segmentation and an updated playbook',
          next: null,
          points: 10,
          feedback:
            'Each fix blocks a step the attacker used: the way in, the admin rights, the spread across the ' +
            'network and the attack on the backups. Testing restores proves the backups will work next time.',
        },
        {
          id: 'b',
          label: 'Buy cyber insurance and move on',
          next: null,
          points: 2,
          feedback:
            'Insurance can help with costs, but it fixes none of the weaknesses the attacker used, so it can ' +
            'happen again.',
        },
        {
          id: 'c',
          label: 'Blame the IT vendor and close the ticket',
          next: null,
          points: 0,
          feedback:
            'Blame does not fix anything. A lessons-learned review focuses on what to change, not who to blame.',
        },
      ],
    },
  ],
}
