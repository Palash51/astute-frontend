import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type Props = {
  sortBy: 'part_no' | 'description' | 'updated_at';
  order: 'asc' | 'desc';
  onSortBy: (v: Props['sortBy']) => void;
  onOrder: (v: Props['order']) => void;
};

export default function SortControl({ sortBy, order, onSortBy, onOrder }: Props) {
  return (
    <div className="flex items-center gap-2">
      <Select value={sortBy} onValueChange={(v) => onSortBy(v as Props['sortBy'])}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="part_no">Part No</SelectItem>
          <SelectItem value="description">Description</SelectItem>
          <SelectItem value="updated_at">Updated</SelectItem>
        </SelectContent>
      </Select>
      <Select value={order} onValueChange={(v) => onOrder(v as Props['order'])}>
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Order" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="asc">Ascending</SelectItem>
          <SelectItem value="desc">Descending</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
