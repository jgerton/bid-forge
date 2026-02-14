import type { BidResponse } from '../types';

interface BidPreviewProps {
  bid: BidResponse;
  onDownloadPdf?: () => void;
  onNewBid?: () => void;
}

function BidPreview({ bid, onDownloadPdf, onNewBid }: BidPreviewProps) {
  const { output } = bid;

  return (
    <div className="bid-preview" role="article" aria-label="Bid Preview">
      <div className="bid-header">
        <h2>{output.project.title}</h2>
        <p>Bid #{output.bid_number} | Date: {output.bid_date} | Valid Until: {output.valid_until}</p>
      </div>

      <section>
        <h3>Contractor</h3>
        <p>{output.contractor.company_name}</p>
        <p>License: {output.contractor.license_number}</p>
        <p>{output.contractor.phone} | {output.contractor.email}</p>
        <p>{output.contractor.address}</p>
      </section>

      <section>
        <h3>Client</h3>
        <p>{output.client.name}</p>
        <p>{output.client.property_address}</p>
      </section>

      <section>
        <h3>Project Details</h3>
        <p>Type: {output.project.type}</p>
        <p>{output.project.description}</p>
        <p>Location: {output.project.location}</p>
        <p>Square Footage: {output.project.square_footage.toLocaleString()} sq ft</p>
        <p>Start: {output.project.estimated_start} | Completion: {output.project.estimated_completion}</p>
        <p>Duration: {output.project.estimated_duration_weeks} weeks</p>
      </section>

      <section>
        <h3>Scope of Work</h3>
        <ul>
          {output.scope_of_work.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Line Items</h3>
        <table aria-label="Line Items">
          <thead>
            <tr>
              <th>Category</th>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit</th>
              <th>Unit Cost</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {output.line_items.map((item, i) => (
              <tr key={i}>
                <td>{item.category}</td>
                <td>{item.description}</td>
                <td>{item.quantity}</td>
                <td>{item.unit}</td>
                <td>${item.unit_cost.toLocaleString()}</td>
                <td>${item.total.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h3>Cost Summary</h3>
        <p>Materials: ${output.cost_summary.subtotal_materials.toLocaleString()}</p>
        <p>Labor: ${output.cost_summary.subtotal_labor.toLocaleString()}</p>
        <p>Permits: ${output.cost_summary.subtotal_permits.toLocaleString()}</p>
        <p>Contingency ({output.cost_summary.contingency_percent}%): ${output.cost_summary.contingency_amount.toLocaleString()}</p>
        <p data-testid="total-amount"><strong>Total: ${output.cost_summary.total.toLocaleString()}</strong></p>
      </section>

      <section>
        <h3>Payment Schedule</h3>
        <ul>
          {output.payment_schedule.map((milestone, i) => (
            <li key={i}>
              {milestone.milestone}: ${milestone.amount.toLocaleString()} ({milestone.percent}%) - Due: {milestone.due}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Timeline</h3>
        <ul>
          {output.timeline.map((phase, i) => (
            <li key={i}>
              {phase.phase}: {phase.duration_weeks} weeks - {phase.description}
            </li>
          ))}
        </ul>
      </section>

      {output.alaska_considerations.length > 0 && (
        <section>
          <h3>Alaska-Specific Considerations</h3>
          <ul>
            {output.alaska_considerations.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h3>Terms & Conditions</h3>
        <ul>
          {output.terms_and_conditions.map((term, i) => (
            <li key={i}>{term}</li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Warranty</h3>
        <p>Workmanship: {output.warranty.workmanship_years} years</p>
        <p>Materials: {output.warranty.materials}</p>
      </section>

      <div className="bid-actions">
        {onDownloadPdf && (
          <button onClick={onDownloadPdf}>Download PDF</button>
        )}
        {onNewBid && (
          <button onClick={onNewBid}>New Bid</button>
        )}
      </div>
    </div>
  );
}

export default BidPreview;
