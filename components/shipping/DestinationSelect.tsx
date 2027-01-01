'use client';
import { useState } from 'react';
import { Check, ChevronsUpDown, Globe2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command';
import type { ShippingOnlyCountry } from '@/lib/shipping/options';
export default function DestinationSelect({
  id,
  countries,
  value,
  onChange,
  loading = false,
}: {
  id: string;
  countries: ShippingOnlyCountry[];
  value: string;
  onChange: (value: string) => void;
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = countries.find((c) => c.pidCountry === value);
  const visible = countries.filter((c) =>
    c.countryName.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery('');
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-label="Destination country"
          aria-expanded={open}
          disabled={loading || !countries.length}
          className="h-12 w-full min-w-0 max-w-full justify-between rounded-xl px-4 text-left font-normal"
        >
          <span className="flex min-w-0 items-center gap-3">
            <Globe2 className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">
              {selected?.countryName ||
                (loading ? 'Loading destinations…' : 'Select destination')}
            </span>
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] p-0"
      >
        <Command shouldFilter={false}>
          <CommandInput
            aria-label="Search destination countries"
            placeholder="Search destination…"
            value={query}
            onValueChange={setQuery}
          />
          <CommandList className="max-h-64">
            <CommandEmpty>No matching destination.</CommandEmpty>
            <CommandGroup>
              {visible.map((c) => (
                <CommandItem
                  key={c.pidCountry}
                  value={c.pidCountry}
                  onSelect={() => {
                    onChange(c.pidCountry);
                    setOpen(false);
                    setQuery('');
                  }}
                  className="min-h-11 cursor-pointer"
                >
                  <Check
                    aria-hidden="true"
                    className={`mr-2 h-4 w-4 ${c.pidCountry === value ? 'opacity-100' : 'opacity-0'}`}
                  />
                  {c.countryName}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
