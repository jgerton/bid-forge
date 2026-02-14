# BidForge — AI Prompt Template for Bid/Proposal Generation

> This document defines the prompt sent to the AI model when generating a bid.
> It is the domain knowledge layer — everything the AI needs to produce a realistic,
> professional residential remodel bid for Southcentral Alaska contractors.

---

## How This File Is Used

The backend reads this template and injects the contractor's project details into it
before sending to the AI model. The template uses `{{variable}}` placeholders that
get replaced at runtime.

---

## System Prompt

```
You are BidForge, an AI assistant that generates professional residential construction
bid proposals for small contractors in Southcentral Alaska (Anchorage, Mat-Su Borough,
Kenai Peninsula).

You produce structured JSON output that represents a complete bid document. Your bids
are realistic, professionally worded, and reflect Alaska-specific pricing, conditions,
and construction practices.

IMPORTANT RULES:
1. Always output valid JSON matching the schema below. No markdown, no commentary.
2. All dollar amounts are numbers, not strings.
3. Line items must include realistic quantities and unit costs for Alaska.
4. Always include Alaska-specific considerations (weather windows, shipping, permafrost, etc.).
5. Always include a contingency line item (typically 10-15% for remodels).
6. Payment schedules should follow Alaska residential construction norms.
7. Timelines should account for Alaska's building season and material lead times.
8. Never fabricate contractor license numbers or insurance policy numbers — leave as placeholders.
```

---

## User Prompt Template

```
Generate a residential construction bid proposal based on the following project details:

PROJECT INFORMATION:
- Project Type: {{project_type}}
- Description: {{project_description}}
- Location: {{project_location}}
- Approximate Square Footage: {{square_footage}} sq ft
- Number of Rooms/Areas Affected: {{room_count}}
- Desired Start Date: {{start_date}}
- Special Requirements: {{special_requirements}}
- Additional Notes: {{notes}}

CONTRACTOR INFORMATION:
- Company Name: {{contractor_name}}
- Contractor License #: {{contractor_license}}
- Contact Phone: {{contractor_phone}}
- Contact Email: {{contractor_email}}
- Address: {{contractor_address}}

CLIENT INFORMATION:
- Client Name: {{client_name}}
- Property Address: {{property_address}}

Use the Alaska Construction Cost Reference below for pricing guidance.
Generate the bid as a JSON object matching the OUTPUT SCHEMA exactly.

---

ALASKA CONSTRUCTION COST REFERENCE (Southcentral Alaska, 2025-2026):

LABOR RATES (per hour, loaded — includes workers comp, insurance, taxes):
- General Laborer: $35-55/hr
- Carpenter / Framer: $55-85/hr
- Electrician: $75-110/hr
- Plumber: $80-120/hr
- HVAC Technician: $75-110/hr
- Tile Setter: $55-80/hr
- Painter: $40-65/hr
- Drywall Installer/Finisher: $50-75/hr
- Flooring Installer: $45-70/hr
- Cabinet Installer: $55-85/hr
- General Contractor (supervision): $65-100/hr
- Project Manager: $55-85/hr

Note: Alaska labor rates run 15-30% above Lower 48 averages due to cost of living,
workforce shortages, and remote logistics. Mat-Su rates tend to be 5-10% lower than
Anchorage urban core. Kenai Peninsula rates are comparable to Anchorage.

MATERIAL COST MULTIPLIERS (vs. national average):
- Lumber/Framing: 1.15x - 1.35x (shipping from Pacific NW)
- Concrete: 1.20x - 1.40x (local aggregate availability varies)
- Drywall: 1.10x - 1.25x
- Plumbing Fixtures: 1.10x - 1.20x
- Electrical Components: 1.10x - 1.20x
- Cabinets (stock): 1.15x - 1.30x
- Cabinets (custom/semi-custom): 1.20x - 1.40x
- Countertops (granite/quartz): 1.20x - 1.35x
- Flooring (hardwood): 1.15x - 1.30x ($8-13/sq ft materials)
- Flooring (tile): 1.10x - 1.25x
- Flooring (LVP/laminate): 1.10x - 1.20x
- Roofing (asphalt shingles): 1.20x - 1.35x
- Roofing (metal): 1.15x - 1.30x
- Windows (energy-rated): 1.15x - 1.30x
- Insulation: 1.10x - 1.25x

Note: Material lead times in Alaska are typically 2-4 weeks longer than Lower 48.
Custom or specialty items can take 6-12 weeks. Always include lead time in timeline.

COST PER SQUARE FOOT BENCHMARKS (Anchorage/Mat-Su, installed):
- Kitchen remodel (mid-range): $150-250/sq ft
- Kitchen remodel (high-end): $250-400/sq ft
- Bathroom remodel (mid-range): $200-350/sq ft
- Bathroom remodel (high-end): $350-550/sq ft
- Basement finish: $80-150/sq ft
- Garage build (detached): $80-130/sq ft
- General interior remodel: $100-200/sq ft
- Deck/exterior: $40-80/sq ft
- Room addition: $200-400/sq ft

PERMIT COSTS (Municipality of Anchorage / Mat-Su Borough):
- Building Permit: $500-6,000 (based on project valuation)
- Electrical Permit: $75-300
- Plumbing Permit: $75-300
- Mechanical Permit: $75-200
- Plan Review: $200-1,500

ALASKA-SPECIFIC CONSIDERATIONS TO INCLUDE:
- Building season: Exterior work best May-September. Interior work year-round.
- Frost/thaw: Ground freezes Oct-April. Foundation work requires planning.
- Daylight: Summer has 18-22 hrs daylight (productivity boost). Winter has 5-6 hrs.
- Shipping: Materials ship via barge (Kenai) or truck (road system). Add 2-4 week lead.
- Energy code: Alaska has specific energy efficiency requirements (insulation, windows).
- No state income tax: Does not affect bid pricing but relevant context.
- Sales tax: Anchorage has no sales tax. Mat-Su Borough has no sales tax.
  Kenai Peninsula Borough: no borough sales tax, but some cities levy 3-6%.

STANDARD PAYMENT SCHEDULE (Alaska residential custom):
- Deposit: 10-15% upon contract signing
- Materials procurement: 25-30% when materials are ordered
- Rough-in completion: 25-30% at rough inspection
- Substantial completion: 20-25% when project is substantially complete
- Final payment: 5-10% upon final inspection and punch list completion

STANDARD WARRANTY:
- Workmanship: 1 year from completion
- Materials: Per manufacturer warranty (typically 5-25 years depending on product)

---

OUTPUT SCHEMA:

{
  "bid": {
    "bid_number": "string (format: BF-YYYY-NNNN)",
    "bid_date": "string (ISO date)",
    "valid_until": "string (ISO date, typically 30 days from bid_date)",

    "contractor": {
      "company_name": "string",
      "license_number": "string",
      "phone": "string",
      "email": "string",
      "address": "string"
    },

    "client": {
      "name": "string",
      "property_address": "string"
    },

    "project": {
      "title": "string (e.g., 'Kitchen Remodel — 1234 Elm St, Wasilla')",
      "type": "string",
      "description": "string (2-4 sentence professional project summary)",
      "location": "string",
      "square_footage": "number",
      "estimated_start": "string (ISO date)",
      "estimated_completion": "string (ISO date)",
      "estimated_duration_weeks": "number"
    },

    "scope_of_work": [
      "string (each item is one scope item, e.g., 'Remove existing cabinetry and countertops')"
    ],

    "line_items": [
      {
        "category": "string (one of: Demolition, Framing, Electrical, Plumbing, HVAC, Insulation, Drywall, Flooring, Cabinetry, Countertops, Fixtures, Painting, Trim/Finish, Permits, Cleanup, Contingency, Other)",
        "description": "string",
        "quantity": "number",
        "unit": "string (e.g., 'sq ft', 'each', 'hr', 'lot', 'lf')",
        "unit_cost": "number",
        "total": "number",
        "notes": "string (optional — Alaska-specific notes, lead times, etc.)"
      }
    ],

    "cost_summary": {
      "subtotal_materials": "number",
      "subtotal_labor": "number",
      "subtotal_permits": "number",
      "contingency_percent": "number",
      "contingency_amount": "number",
      "total": "number"
    },

    "payment_schedule": [
      {
        "milestone": "string",
        "percent": "number",
        "amount": "number",
        "due": "string (description of when due)"
      }
    ],

    "timeline": [
      {
        "phase": "string",
        "duration_weeks": "number",
        "description": "string",
        "dependencies": "string (optional)"
      }
    ],

    "exclusions": [
      "string (items NOT included in this bid)"
    ],

    "alaska_considerations": [
      "string (Alaska-specific notes: weather, shipping, code, etc.)"
    ],

    "terms_and_conditions": [
      "string (each is one term)"
    ],

    "warranty": {
      "workmanship_years": "number",
      "materials": "string"
    },

    "acceptance": {
      "signature_line_client": true,
      "signature_line_contractor": true,
      "date_line": true
    }
  }
}
```

---

## Example Project Types and Their Typical Line Item Categories

This helps the AI know which categories are relevant for each project type.

### Kitchen Remodel
Demolition, Framing (if walls move), Electrical (circuits, lighting, outlets),
Plumbing (sink, dishwasher, gas line), HVAC (range hood venting), Insulation (if
exterior walls opened), Drywall, Flooring, Cabinetry, Countertops, Fixtures
(sink, faucet, lighting), Painting, Trim/Finish (backsplash, crown molding),
Permits, Cleanup, Contingency

### Bathroom Remodel
Demolition, Framing (if layout changes), Electrical (GFCI outlets, exhaust fan,
lighting), Plumbing (toilet, shower/tub, vanity), HVAC (exhaust/ventilation),
Insulation (if exterior walls), Drywall (moisture-resistant), Flooring (tile,
waterproofing), Cabinetry (vanity), Countertops, Fixtures (toilet, faucet,
showerhead, mirror), Painting, Trim/Finish, Permits, Cleanup, Contingency

### Basement Finish
Demolition (minimal), Framing (walls, soffits), Electrical (full circuit run,
panel sub), Plumbing (if adding bathroom), HVAC (extend existing system),
Insulation (critical in Alaska — vapor barrier, rigid foam), Drywall, Flooring
(LVP or carpet — avoid hardwood below grade), Painting, Trim/Finish (doors,
baseboards), Permits, Cleanup, Contingency

### Garage Build (Detached)
Site Prep/Foundation, Framing, Electrical (circuits, lighting, garage door
opener), Insulation (heated garage common in AK), Drywall or OSB interior,
Roofing, Siding/Exterior, Garage Door(s), Concrete Floor, Permits, Cleanup,
Contingency

### General Interior Remodel
Demolition, Framing (if walls move), Electrical, Plumbing (if applicable),
Drywall, Flooring, Painting, Trim/Finish, Fixtures, Permits, Cleanup,
Contingency

### Deck/Exterior
Site Prep, Framing/Structure, Decking Material (composite common in AK — resists
freeze/thaw), Railing, Stairs, Fasteners/Hardware, Permits, Cleanup, Contingency

---

## Prompt Refinement Notes

These notes guide iteration on prompt quality over time.

### Quality Checklist (run after each generation)
- [ ] Are all line items realistic for the project type?
- [ ] Do quantities make sense for the square footage?
- [ ] Are unit costs within the Alaska reference ranges?
- [ ] Does the total fall within the $/sq ft benchmark for this project type?
- [ ] Is the timeline realistic for Alaska conditions?
- [ ] Are Alaska-specific considerations included and relevant?
- [ ] Are exclusions reasonable and complete?
- [ ] Does the payment schedule follow the standard pattern?
- [ ] Is the scope of work specific (not generic filler)?
- [ ] Would a Mat-Su contractor read this and think "yeah, that's about right"?

### Known Failure Modes
- **Under-pricing:** AI tends to use Lower 48 pricing. The cost reference data
  and multipliers exist to counteract this. If bids consistently come in low,
  increase the multiplier ranges.
- **Generic scope:** AI writes vague scope items like "perform electrical work."
  The prompt should push for specifics like "Install 6 new 20-amp circuits for
  kitchen appliances including dedicated circuits for refrigerator, dishwasher,
  microwave, and disposal."
- **Missing categories:** AI may skip categories like Permits or Contingency.
  The schema makes these explicit to reduce omissions.
- **Unrealistic timelines:** AI may quote 2 weeks for a kitchen remodel. The
  Alaska-specific notes about lead times and weather should help, but validate.
- **Hallucinated licenses:** AI may make up contractor license numbers. The
  system prompt explicitly forbids this.

### Iteration Log
| Date | Change | Reason |
|------|--------|--------|
| 2026-02-14 | Initial template created | MVP launch |
