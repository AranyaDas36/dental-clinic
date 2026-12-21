import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { submitPublicAppointment } from '@/api/public';
import { AppointmentSection } from './AppointmentSection';

vi.mock('@/api/public', () => ({ submitPublicAppointment: vi.fn() }));

const settings = { heading: 'Request an appointment', description: '', successMessage: 'Thanks.' };

describe('AppointmentSection', () => {
  beforeEach(() => {
    vi.mocked(submitPublicAppointment)
      .mockReset()
      .mockResolvedValue({ id: 'ref-1', status: 'pending', message: 'ok' });
  });

  it('submits when only the required fields are filled in', async () => {
    render(<AppointmentSection services={[]} settings={settings} />);
    fireEvent.change(screen.getByLabelText('Full name *'), { target: { value: ' Asha ' } });
    fireEvent.change(screen.getByLabelText('Phone number *'), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Appointment Request' }));

    expect(await screen.findByText('Request Received Successfully')).toBeInTheDocument();
    expect(submitPublicAppointment).toHaveBeenCalledWith({
      patientName: 'Asha',
      phone: '9876543210',
      preferredTime: 'Morning',
    });
  });

  it('still rejects missing required fields and malformed emails', async () => {
    render(<AppointmentSection services={[]} settings={settings} />);
    fireEvent.change(screen.getByLabelText('Email (optional)'), { target: { value: 'nope' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Appointment Request' }));

    await waitFor(() =>
      expect(screen.getByText('Please check this email address.')).toBeInTheDocument(),
    );
    expect(screen.getByText('Please enter your full name.')).toBeInTheDocument();
    expect(submitPublicAppointment).not.toHaveBeenCalled();
  });
});
