import { useState } from 'react';
import { Button } from '@/components/Button';

export const ErrorTriggerButton = () => {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error from ErrorTrigger');
  }

  return (
    <Button type="button" onClick={() => setShouldThrow(true)}>
      Trigger error (demo)
    </Button>
  );
};
