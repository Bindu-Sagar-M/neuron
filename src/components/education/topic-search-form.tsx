'use client';

import { searchTopicAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUser } from '@/firebase';

export function TopicSearchForm() {
  const { user } = useUser();

  return (
    <form action={searchTopicAction} className="space-y-6">
      {user && <input type="hidden" name="userId" value={user.uid} />}
      <div className="space-y-2">
        <Label htmlFor="grade">Grade</Label>
        <Select name="grade" required>
          <SelectTrigger id="grade">
            <SelectValue placeholder="Select your grade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="9">9th Grade</SelectItem>
            <SelectItem value="10">10th Grade</SelectItem>
            <SelectItem value="11">11th Grade (PU College 1st Year)</SelectItem>
            <SelectItem value="12">12th Grade (PU College 2nd Year)</SelectItem>
            <SelectItem value="ug">Undergraduate</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="subject">Subject</Label>
        <Select name="subject" required>
          <SelectTrigger id="subject">
            <SelectValue placeholder="Select a subject" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Physics">Physics</SelectItem>
            <SelectItem value="Chemistry">Chemistry</SelectItem>
            <SelectItem value="Biology">Biology</SelectItem>
            <SelectItem value="Mathematics">Mathematics</SelectItem>
            <SelectItem value="Computer Science">Computer Science</SelectItem>
            <SelectItem value="History">History</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="topic">Topic</Label>
        <Input
          id="topic"
          name="topic"
          placeholder="e.g., Photosynthesis, Newton's Laws of Motion"
          required
        />
      </div>
      <Button type="submit" className="w-full">
        Start Learning
      </Button>
    </form>
  );
}
