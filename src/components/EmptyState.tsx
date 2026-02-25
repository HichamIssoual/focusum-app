import { AppText } from './AppText';
import { Card } from './Card';

export const EmptyState = ({ message }: { message: string }) => (
  <Card style={{ alignItems: 'center' }}>
    <AppText muted>{message}</AppText>
  </Card>
);
