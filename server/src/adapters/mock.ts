import type { AIAdapter, GenerateBidResult } from './types.js';
import type { BidRequest, BidDocument } from '../types.js';

export class MockAdapter implements AIAdapter {
  readonly provider = 'mock';

  async generateBid(request: BidRequest): Promise<GenerateBidResult> {
    const bidDate = new Date().toISOString().split('T')[0];
    const validUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const subtotalMaterials = request.square_footage * 80;
    const subtotalLabor = request.square_footage * 65;
    const subtotalPermits = 1200;
    const subtotal = subtotalMaterials + subtotalLabor + subtotalPermits;
    const contingencyPercent = 10;
    const contingencyAmount = Math.round(subtotal * (contingencyPercent / 100));
    const total = subtotal + contingencyAmount;

    const document: BidDocument = {
      bid_number: `BF-${new Date().getFullYear()}-0001`,
      bid_date: bidDate,
      valid_until: validUntil,
      contractor: {
        company_name: request.contractor_name,
        license_number: request.contractor_license,
        phone: request.contractor_phone,
        email: request.contractor_email,
        address: request.contractor_address,
      },
      client: {
        name: request.client_name,
        property_address: request.property_address,
      },
      project: {
        title: `${request.project_type} — ${request.property_address}`,
        type: request.project_type,
        description: request.project_description,
        location: request.project_location,
        square_footage: request.square_footage,
        estimated_start: request.start_date,
        estimated_completion: new Date(
          new Date(request.start_date).getTime() + 10 * 7 * 24 * 60 * 60 * 1000
        )
          .toISOString()
          .split('T')[0],
        estimated_duration_weeks: 10,
      },
      scope_of_work: [
        `Complete ${request.project_type.toLowerCase()} as described`,
        'Remove existing fixtures and materials as needed',
        'Install new materials per specifications',
        'Final cleanup and inspection',
      ],
      line_items: [
        {
          category: 'Demolition',
          description: 'Remove existing fixtures and materials',
          quantity: 1,
          unit: 'lot',
          unit_cost: 3000,
          total: 3000,
        },
        {
          category: 'Framing',
          description: 'Framing modifications as needed',
          quantity: request.square_footage * 0.3,
          unit: 'sq ft',
          unit_cost: 12,
          total: Math.round(request.square_footage * 0.3 * 12),
        },
        {
          category: 'Electrical',
          description: 'Electrical rough-in and finish',
          quantity: 1,
          unit: 'lot',
          unit_cost: 4500,
          total: 4500,
        },
        {
          category: 'Plumbing',
          description: 'Plumbing rough-in and finish',
          quantity: 1,
          unit: 'lot',
          unit_cost: 3800,
          total: 3800,
        },
        {
          category: 'Flooring',
          description: 'Supply and install flooring',
          quantity: request.square_footage,
          unit: 'sq ft',
          unit_cost: 12,
          total: request.square_footage * 12,
        },
        {
          category: 'Painting',
          description: 'Interior painting — walls and trim',
          quantity: request.square_footage * 3,
          unit: 'sq ft',
          unit_cost: 3.5,
          total: Math.round(request.square_footage * 3 * 3.5),
        },
        {
          category: 'Permits',
          description: 'Building, electrical, and plumbing permits',
          quantity: 1,
          unit: 'lot',
          unit_cost: subtotalPermits,
          total: subtotalPermits,
        },
        {
          category: 'Contingency',
          description: `${contingencyPercent}% contingency for unforeseen conditions`,
          quantity: 1,
          unit: 'lot',
          unit_cost: contingencyAmount,
          total: contingencyAmount,
        },
      ],
      cost_summary: {
        subtotal_materials: subtotalMaterials,
        subtotal_labor: subtotalLabor,
        subtotal_permits: subtotalPermits,
        contingency_percent: contingencyPercent,
        contingency_amount: contingencyAmount,
        total,
      },
      payment_schedule: [
        {
          milestone: 'Deposit',
          percent: 10,
          amount: Math.round(total * 0.1),
          due: 'Upon contract signing',
        },
        {
          milestone: 'Materials procurement',
          percent: 30,
          amount: Math.round(total * 0.3),
          due: 'When materials are ordered',
        },
        {
          milestone: 'Rough-in completion',
          percent: 30,
          amount: Math.round(total * 0.3),
          due: 'At rough inspection approval',
        },
        {
          milestone: 'Substantial completion',
          percent: 20,
          amount: Math.round(total * 0.2),
          due: 'When project is substantially complete',
        },
        {
          milestone: 'Final payment',
          percent: 10,
          amount: Math.round(total * 0.1),
          due: 'Upon final inspection and punch list completion',
        },
      ],
      timeline: [
        {
          phase: 'Material procurement',
          duration_weeks: 3,
          description: 'Order and receive materials (Alaska lead times apply)',
        },
        {
          phase: 'Demolition',
          duration_weeks: 1,
          description: 'Remove existing fixtures and prep for new work',
        },
        {
          phase: 'Rough-in',
          duration_weeks: 2,
          description: 'Framing, electrical, and plumbing rough-in',
        },
        {
          phase: 'Finish work',
          duration_weeks: 3,
          description: 'Flooring, painting, fixtures, and trim',
        },
        {
          phase: 'Final inspection',
          duration_weeks: 1,
          description: 'Inspection, punch list, and final walkthrough',
        },
      ],
      exclusions: [
        'Appliance purchase and delivery',
        'Structural engineering (if required)',
        'Asbestos or lead paint abatement',
        'Work outside defined project area',
      ],
      alaska_considerations: [
        'Material lead times: 2-4 weeks from Pacific NW suppliers',
        'Project scheduled within optimal building season (May-September)',
        'Alaska labor rates reflect 15-30% premium over Lower 48',
        'Energy code compliance for insulation and windows if exterior walls affected',
      ],
      terms_and_conditions: [
        'This bid is valid for 30 days from the date of issue.',
        'Changes to scope of work require a written change order with cost adjustment.',
        'Owner responsible for obtaining HOA approval if applicable.',
        'Contractor carries general liability and workers compensation insurance.',
        'Payment terms as outlined in payment schedule above.',
        'All work shall comply with Alaska building codes and local municipality requirements.',
        'Material prices subject to change due to shipping and supply chain conditions.',
        'Schedule may be adjusted due to weather conditions during Alaska building season.',
      ],
      warranty: {
        workmanship_years: 1,
        materials: 'Per manufacturer warranty (typically 5-25 years depending on product)',
      },
      acceptance: {
        signature_line_client: true,
        signature_line_contractor: true,
        date_line: true,
      },
    };

    return {
      document,
      usage: {
        input_tokens: 0,
        output_tokens: 0,
        total_tokens: 0,
      },
    };
  }
}
