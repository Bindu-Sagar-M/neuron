'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';

const colleges = [
  { value: 'university_of_bangalore', label: 'University of Bangalore' },
  { value: 'christ_university', label: 'Christ University' },
  { value: 'jain_university', label: 'Jain University' },
  { value: 'reva_university', label: 'Reva University' },
  {
    value: 'pes_university',
    label: 'PES University',
  },
];

const detailsSchema = z.object({
  campusId: z.string().min(1, 'Campus ID is required'),
  phone: z.string().regex(/^\d{10}$/, 'Please enter a valid 10-digit phone number'),
});

const otpSchema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

type Step = 'selectCollege' | 'enterDetails' | 'verifyOtp' | 'success';

export function PortalLinker() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<Step>('selectCollege');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState('');
  const [popoverOpen, setPopoverOpen] = useState(false);

  const detailsForm = useForm<z.infer<typeof detailsSchema>>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { campusId: '', phone: '' },
  });

  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  });

  const handleNext = () => {
    if (step === 'selectCollege' && selectedCollege) {
      setStep('enterDetails');
    }
  };

  const onDetailsSubmit = (values: z.infer<typeof detailsSchema>) => {
    setIsLoading(true);
    // Simulate API call to send OTP
    setTimeout(() => {
      setIsLoading(false);
      setStep('verifyOtp');
    }, 1500);
  };
  
  const onOtpSubmit = (values: z.infer<typeof otpSchema>) => {
      setIsLoading(true);
      // Simulate OTP verification
    setTimeout(() => {
        setIsLoading(false);
        if (values.otp === '123456') { // Mock OTP
            setStep('success');
        } else {
            otpForm.setError('otp', { type: 'manual', message: 'Invalid OTP. Please try again.' });
        }
    }, 1500);
  };


  const resetFlow = () => {
    setStep('selectCollege');
    setSelectedCollege('');
    detailsForm.reset();
    otpForm.reset();
    setIsLoading(false);
  };

  const renderContent = () => {
    switch (step) {
      case 'selectCollege':
        return (
          <>
            <DialogHeader>
              <DialogTitle>Link Your School Portal</DialogTitle>
              <DialogDescription>
                Select your college or university to begin.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={popoverOpen}
                    className="w-full justify-between"
                  >
                    {selectedCollege
                      ? colleges.find(
                          (college) => college.value === selectedCollege
                        )?.label
                      : 'Select college...'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                  <Command>
                    <CommandInput placeholder="Search college..." />
                    <CommandList>
                      <CommandEmpty>No college found.</CommandEmpty>
                      <CommandGroup>
                        {colleges.map((college) => (
                          <CommandItem
                            key={college.value}
                            value={college.value}
                            onSelect={(currentValue) => {
                              setSelectedCollege(
                                currentValue === selectedCollege ? '' : currentValue
                              );
                              setPopoverOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4',
                                selectedCollege === college.value
                                  ? 'opacity-100'
                                  : 'opacity-0'
                              )}
                            />
                            {college.label}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <DialogFooter>
              <Button onClick={handleNext} disabled={!selectedCollege}>
                Next
              </Button>
            </DialogFooter>
          </>
        );
      case 'enterDetails':
        return (
          <>
            <DialogHeader>
              <DialogTitle>Enter Your Details</DialogTitle>
              <DialogDescription>
                Provide your campus ID and registered phone number.
              </DialogDescription>
            </DialogHeader>
            <Form {...detailsForm}>
              <form onSubmit={detailsForm.handleSubmit(onDetailsSubmit)} className="space-y-4 py-4">
                <FormField
                    control={detailsForm.control}
                    name="campusId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campus ID</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 12345" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={detailsForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Registered Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 9876543210" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                      <Button type="submit" disabled={isLoading}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Get OTP
                      </Button>
                  </DialogFooter>
              </form>
            </Form>
          </>
        );
        case 'verifyOtp':
        return (
          <>
            <DialogHeader>
              <DialogTitle>Verify OTP</DialogTitle>
              <DialogDescription>
                Enter the 6-digit OTP sent to your registered phone number. (Hint: use 123456)
              </DialogDescription>
            </DialogHeader>
            <Form {...otpForm}>
              <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-4 py-4">
                  <FormField
                    control={otpForm.control}
                    name="otp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>One-Time Password</FormLabel>
                        <FormControl>
                          <Input placeholder="- - - - - -" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                      <Button type="submit" disabled={isLoading}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Verify & Link Portal
                      </Button>
                  </DialogFooter>
              </form>
            </Form>
          </>
        );
      case 'success':
        return (
          <>
            <DialogHeader>
              <DialogTitle>Portal Linked Successfully!</DialogTitle>
              <DialogDescription>
                Your portal has been connected. Your syllabus and topics will now sync automatically.
              </DialogDescription>
            </DialogHeader>
            <div className="py-8 text-center">
                <Check className="mx-auto h-16 w-16 text-green-500" />
            </div>
            <DialogFooter>
              <Button onClick={() => setIsOpen(false)}>Done</Button>
            </DialogFooter>
          </>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if(!open) setTimeout(resetFlow, 300) }}>
      <DialogTrigger asChild>
        <Button size="lg">Connect Portal</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
