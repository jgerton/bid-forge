import { useState } from 'react';
import type { BidRequest } from '../types';

interface BidFormProps {
  onSubmit: (data: BidRequest) => void;
  isLoading?: boolean;
  modelProvider?: string;
}

const PROJECT_TYPES = [
  'Kitchen Remodel',
  'Bathroom Remodel',
  'Garage Build',
  'Garage Remodel',
  'Addition',
  'Deck/Patio',
  'Basement Finish',
  'Whole Home Remodel',
  'Other',
];

function BidForm({ onSubmit, isLoading = false, modelProvider }: BidFormProps) {
  const [formData, setFormData] = useState({
    project_type: '',
    project_description: '',
    project_location: 'Anchorage, AK',
    square_footage: '',
    room_count: '',
    start_date: '',
    special_requirements: '',
    notes: '',
    contractor_name: '',
    contractor_license: '',
    contractor_phone: '',
    contractor_email: '',
    contractor_address: '',
    client_name: '',
    property_address: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const requiredFields: (keyof typeof formData)[] = [
    'project_type',
    'project_description',
    'project_location',
    'square_footage',
    'room_count',
    'start_date',
    'contractor_name',
    'contractor_license',
    'contractor_phone',
    'contractor_email',
    'contractor_address',
    'client_name',
    'property_address',
  ];

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    for (const field of requiredFields) {
      if (!formData[field].toString().trim()) {
        newErrors[field] = 'This field is required';
      }
    }

    const sqft = Number(formData.square_footage);
    if (formData.square_footage && (isNaN(sqft) || sqft <= 0)) {
      newErrors.square_footage = 'Must be a positive number';
    }

    const rooms = Number(formData.room_count);
    if (formData.room_count && (isNaN(rooms) || rooms <= 0 || !Number.isInteger(rooms))) {
      newErrors.room_count = 'Must be a positive integer';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const bidRequest: BidRequest = {
      ...formData,
      square_footage: Number(formData.square_footage),
      room_count: Number(formData.room_count),
      special_requirements: formData.special_requirements || undefined,
      notes: formData.notes || undefined,
      model_provider: modelProvider,
    };

    onSubmit(bidRequest);
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Bid Request Form" noValidate>
      <fieldset disabled={isLoading}>
        <legend>Project Details</legend>

        <label htmlFor="project_type">Project Type</label>
        <select
          id="project_type"
          name="project_type"
          value={formData.project_type}
          onChange={handleChange}
          required
        >
          <option value="">Select project type...</option>
          {PROJECT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {errors.project_type && <span role="alert">{errors.project_type}</span>}

        <label htmlFor="project_description">Project Description</label>
        <textarea
          id="project_description"
          name="project_description"
          value={formData.project_description}
          onChange={handleChange}
          required
          rows={3}
        />
        {errors.project_description && <span role="alert">{errors.project_description}</span>}

        <label htmlFor="project_location">Location</label>
        <input
          id="project_location"
          name="project_location"
          type="text"
          value={formData.project_location}
          onChange={handleChange}
          required
        />
        {errors.project_location && <span role="alert">{errors.project_location}</span>}

        <label htmlFor="square_footage">Square Footage</label>
        <input
          id="square_footage"
          name="square_footage"
          type="number"
          value={formData.square_footage}
          onChange={handleChange}
          min="1"
          required
        />
        {errors.square_footage && <span role="alert">{errors.square_footage}</span>}

        <label htmlFor="room_count">Number of Rooms</label>
        <input
          id="room_count"
          name="room_count"
          type="number"
          value={formData.room_count}
          onChange={handleChange}
          min="1"
          step="1"
          required
        />
        {errors.room_count && <span role="alert">{errors.room_count}</span>}

        <label htmlFor="start_date">Desired Start Date</label>
        <input
          id="start_date"
          name="start_date"
          type="date"
          value={formData.start_date}
          onChange={handleChange}
          required
        />
        {errors.start_date && <span role="alert">{errors.start_date}</span>}

        <label htmlFor="special_requirements">Special Requirements</label>
        <textarea
          id="special_requirements"
          name="special_requirements"
          value={formData.special_requirements}
          onChange={handleChange}
          rows={2}
        />

        <label htmlFor="notes">Additional Notes</label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={2}
        />
      </fieldset>

      <fieldset disabled={isLoading}>
        <legend>Contractor Information</legend>

        <label htmlFor="contractor_name">Company Name</label>
        <input
          id="contractor_name"
          name="contractor_name"
          type="text"
          value={formData.contractor_name}
          onChange={handleChange}
          required
        />
        {errors.contractor_name && <span role="alert">{errors.contractor_name}</span>}

        <label htmlFor="contractor_license">License Number</label>
        <input
          id="contractor_license"
          name="contractor_license"
          type="text"
          value={formData.contractor_license}
          onChange={handleChange}
          required
        />
        {errors.contractor_license && <span role="alert">{errors.contractor_license}</span>}

        <label htmlFor="contractor_phone">Phone</label>
        <input
          id="contractor_phone"
          name="contractor_phone"
          type="tel"
          value={formData.contractor_phone}
          onChange={handleChange}
          required
        />
        {errors.contractor_phone && <span role="alert">{errors.contractor_phone}</span>}

        <label htmlFor="contractor_email">Email</label>
        <input
          id="contractor_email"
          name="contractor_email"
          type="email"
          value={formData.contractor_email}
          onChange={handleChange}
          required
        />
        {errors.contractor_email && <span role="alert">{errors.contractor_email}</span>}

        <label htmlFor="contractor_address">Address</label>
        <input
          id="contractor_address"
          name="contractor_address"
          type="text"
          value={formData.contractor_address}
          onChange={handleChange}
          required
        />
        {errors.contractor_address && <span role="alert">{errors.contractor_address}</span>}
      </fieldset>

      <fieldset disabled={isLoading}>
        <legend>Client Information</legend>

        <label htmlFor="client_name">Client Name</label>
        <input
          id="client_name"
          name="client_name"
          type="text"
          value={formData.client_name}
          onChange={handleChange}
          required
        />
        {errors.client_name && <span role="alert">{errors.client_name}</span>}

        <label htmlFor="property_address">Property Address</label>
        <input
          id="property_address"
          name="property_address"
          type="text"
          value={formData.property_address}
          onChange={handleChange}
          required
        />
        {errors.property_address && <span role="alert">{errors.property_address}</span>}
      </fieldset>

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Generating Bid...' : 'Generate Bid'}
      </button>
    </form>
  );
}

export default BidForm;
