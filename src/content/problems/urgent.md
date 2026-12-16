---
# CLIENT: clinical copy drafted by the web team. The clinic's dentist must review and sign off
# before launch, together with V1's /emergency/ page; then set signedOff: true and lastReviewed.
# FIRST AID: every `steps` line below is copied word for word from V1's /emergency/ page
# (src/components/pages/EmergencyPage.astro). Change both together, never one.
title: "Urgent: severe pain, swelling or injury"
summary: "Call first. Use these first-aid steps until you reach us."
order: 8
urgent: true
getHelpToday:
  - "Knocked-out, broken or loosened tooth"
  - "Swelling, or severe pain painkillers don't help"
  - "Bleeding that won't stop with pressure"
doNowTitle: "First aid until you arrive"
doNow:
  - icon: tooth-gap
    label: "Knocked-out adult tooth"
    steps:
      - "Pick the tooth up by the white crown, not the root."
      - "If it is dirty, rinse it for a few seconds in milk or clean water. Do not scrub it."
      - "If you can, push it back into its socket and bite gently on a clean handkerchief."
      - "If not, bring it in milk, or held inside your cheek. Do not keep it in water."
      - "Call now: the first 30–60 minutes matter most."
  - icon: child
    label: "Knocked-out milk tooth"
    steps:
      - "Do not put a milk tooth back; it can damage the adult tooth growing underneath."
      - "Press a clean cloth on the gum to stop the bleeding."
      - "Call us for a check the same day."
  - icon: tooth-chipped
    label: "Broken or chipped tooth"
    steps:
      - "Rinse your mouth with warm water."
      - "If you find the broken piece, bring it in milk."
      - "Hold a cold pack on the outside of the cheek for swelling."
      - "Call us; come the same day if there is severe pain or you can see pink inside the tooth."
  - icon: medicine
    label: "Severe toothache"
    steps:
      - "Rinse with warm water and floss gently to remove trapped food."
      - "Take a pain reliever only as directed on the pack, and ask a pharmacist if you take other medicines."
      - "Do not put a tablet or clove oil on the gum; it can burn the gum."
      - "Call us. Come the same day if there is also swelling or fever."
  - icon: cold-pack
    label: "Face or gum swelling"
    steps:
      - "Hold a cold pack wrapped in a cloth on the outside of the cheek, 10–15 minutes at a time; do not use heat."
      - "Do not press or burst the swelling."
      - "Call us today. If breathing or swallowing is affected, go straight to a hospital emergency department."
  - icon: pressure
    label: "Bleeding after an extraction"
    steps:
      - "Sit upright and bite firmly on folded clean gauze or a handkerchief for 30 minutes, without checking it."
      - "Do not rinse, spit or use a straw."
      - "Rest with your head raised."
      - "Call us if it has not stopped."
reviewedBy: dr-lead-dentist
lastReviewed: 2026-11-30
signedOff: false
---

## When you arrive

Tell the front desk it is an emergency. You may be seen between booked appointments, so there can be a short wait. The dentist first relieves pain and controls infection or bleeding, sometimes with a temporary treatment. Before anything further, you get the options and a written estimate.

## When the clinic is closed

Call the emergency number above. It is answered [emergency line hours]. If you can't get through and it is severe, go to the nearest hospital emergency department or call 112.

The [emergency page](/emergency/) also covers a lost filling or crown and a braces wire poking your cheek.
