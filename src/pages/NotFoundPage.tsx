import { useNavigate } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="pt-safe">
      <EmptyState
        icon={<Truck className="h-10 w-10" />}
        title="Sahifa topilmadi"
        text="Bu yo'l bizning food truck marshrutida yo'q."
        action={<Button block onClick={() => navigate('/')}>Bosh sahifa</Button>}
      />
    </div>
  );
}
