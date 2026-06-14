import { PrayerCard } from '@features/prayer/PrayerCard';
import { fireEvent, render, screen } from '@testing-library/react-native';

describe('PrayerCard', () => {
  const defaultProps = {
    name: 'Asr', time: '15:47',
    isNext: false, isPast: false, onPress: jest.fn(),
  };

  it('renders prayer name and time', () => {
    render(<PrayerCard {...defaultProps} />);
    expect(screen.getByText('Asr')).toBeTruthy();
    expect(screen.getByText('15:47')).toBeTruthy();
  });

  it('shows checkmark when isPast=true', () => {
    render(<PrayerCard {...defaultProps} isPast={true} />);
    expect(screen.getByText('✓')).toBeTruthy();
  });

  it('calls onPress with prayer name', () => {
    render(<PrayerCard {...defaultProps} />);
    fireEvent.press(screen.getByText('Asr'));
    expect(defaultProps.onPress).toHaveBeenCalledWith('Asr');
  });
});