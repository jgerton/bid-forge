import { useState } from 'react';
import type { BidResponse, BidDocument, LineItem } from '../types';

interface BidPreviewProps {
  bid: BidResponse;
  onDownloadPdf?: () => void;
  onNewBid?: () => void;
  onSave?: (updatedOutput: BidDocument) => void;
}

function recalculateCostSummary(lineItems: LineItem[], contingencyPercent: number) {
  const subtotalMaterials = lineItems
    .filter((i) => !['Permits', 'Contingency'].includes(i.category))
    .reduce((sum, i) => sum + i.total, 0) * 0.55;
  const subtotalLabor = lineItems
    .filter((i) => !['Permits', 'Contingency'].includes(i.category))
    .reduce((sum, i) => sum + i.total, 0) * 0.45;
  const subtotalPermits = lineItems
    .filter((i) => i.category === 'Permits')
    .reduce((sum, i) => sum + i.total, 0);
  const subtotal = subtotalMaterials + subtotalLabor + subtotalPermits;
  const contingencyAmount = Math.round(subtotal * (contingencyPercent / 100));
  const total = Math.round(subtotal + contingencyAmount);

  return {
    subtotal_materials: Math.round(subtotalMaterials),
    subtotal_labor: Math.round(subtotalLabor),
    subtotal_permits: subtotalPermits,
    contingency_percent: contingencyPercent,
    contingency_amount: contingencyAmount,
    total,
  };
}

function BidPreview({ bid, onDownloadPdf, onNewBid, onSave }: BidPreviewProps) {
  const { output } = bid;
  const [isEditing, setIsEditing] = useState(false);
  const [editedItems, setEditedItems] = useState<LineItem[]>(output.line_items);
  const [isEditingTerms, setIsEditingTerms] = useState(false);
  const [editedTerms, setEditedTerms] = useState<string[]>(output.terms_and_conditions);

  function handleItemChange(index: number, field: 'quantity' | 'unit_cost', value: string) {
    const numValue = parseFloat(value) || 0;
    setEditedItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: numValue,
        total: field === 'quantity'
          ? numValue * updated[index].unit_cost
          : updated[index].quantity * numValue,
      };
      return updated;
    });
  }

  function handleSave() {
    const costSummary = recalculateCostSummary(
      editedItems,
      output.cost_summary.contingency_percent
    );
    const updatedOutput: BidDocument = {
      ...output,
      line_items: editedItems,
      cost_summary: costSummary,
      terms_and_conditions: editedTerms,
    };
    onSave?.(updatedOutput);
    setIsEditing(false);
    setIsEditingTerms(false);
  }

  function handleCancelEdit() {
    setEditedItems(output.line_items);
    setEditedTerms(output.terms_and_conditions);
    setIsEditing(false);
    setIsEditingTerms(false);
  }

  function handleTermChange(index: number, value: string) {
    setEditedTerms((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  }

  function handleAddTerm() {
    setEditedTerms((prev) => [...prev, '']);
  }

  function handleRemoveTerm(index: number) {
    setEditedTerms((prev) => prev.filter((_, i) => i !== index));
  }

  const displayItems = isEditing ? editedItems : output.line_items;

  return (
    <div className="bid-preview" role="article" aria-label="Bid Preview">
      <div className="company-header" data-testid="company-header">
        <h2 className="company-name">{output.contractor.company_name}</h2>
        <p className="company-details">
          License #{output.contractor.license_number} | {output.contractor.phone} | {output.contractor.email}
        </p>
        <p className="company-address">{output.contractor.address}</p>
      </div>

      <div className="bid-header">
        <h2>{output.project.title}</h2>
        <p>Bid #{output.bid_number} | Date: {output.bid_date} | Valid Until: {output.valid_until}</p>
      </div>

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
        {!isEditing && onSave && (
          <button onClick={() => setIsEditing(true)}>Edit Line Items</button>
        )}
        {isEditing && (
          <div className="edit-actions">
            <button onClick={handleSave}>Save Changes</button>
            <button onClick={handleCancelEdit}>Cancel</button>
          </div>
        )}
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
            {displayItems.map((item, i) => (
              <tr key={i}>
                <td>{item.category}</td>
                <td>{item.description}</td>
                <td>
                  {isEditing ? (
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(i, 'quantity', e.target.value)}
                      aria-label={`${item.category} quantity`}
                      min="0"
                      step="any"
                    />
                  ) : (
                    item.quantity
                  )}
                </td>
                <td>{item.unit}</td>
                <td>
                  {isEditing ? (
                    <input
                      type="number"
                      value={item.unit_cost}
                      onChange={(e) => handleItemChange(i, 'unit_cost', e.target.value)}
                      aria-label={`${item.category} unit cost`}
                      min="0"
                      step="any"
                    />
                  ) : (
                    `$${item.unit_cost.toLocaleString()}`
                  )}
                </td>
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

      <section data-testid="terms-section">
        <h3>Terms & Conditions</h3>
        {!isEditingTerms && onSave && (
          <button onClick={() => setIsEditingTerms(true)}>Edit Terms</button>
        )}
        {isEditingTerms ? (
          <div className="terms-editor">
            {editedTerms.map((term, i) => (
              <div key={i} className="term-row">
                <input
                  type="text"
                  value={term}
                  onChange={(e) => handleTermChange(i, e.target.value)}
                  aria-label={`Term ${i + 1}`}
                />
                <button onClick={() => handleRemoveTerm(i)} aria-label={`Remove term ${i + 1}`}>Remove</button>
              </div>
            ))}
            <button onClick={handleAddTerm}>Add Term</button>
            <div className="edit-actions">
              <button onClick={handleSave}>Save Changes</button>
              <button onClick={handleCancelEdit}>Cancel</button>
            </div>
          </div>
        ) : (
          <ul>
            {output.terms_and_conditions.map((term, i) => (
              <li key={i}>{term}</li>
            ))}
          </ul>
        )}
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
