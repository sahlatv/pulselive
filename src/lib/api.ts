import { supabase } from './supabase';
import { Poll, PollStatus, Option, Vote, Question } from '../types/index';

// POLLS
export async function getAllPolls(): Promise<Poll[]> {
  const { data, error } = await supabase
    .from('polls')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getPollById(id: string): Promise<Poll | null> {
  const { data, error } = await supabase
    .from('polls')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data || null;
}

export async function createPoll(
  title: string,
  question: string,
  type: 'choice' | 'qa'
): Promise<Poll> {
  const { data, error } = await supabase
    .from('polls')
    .insert({
      title,
      question,
      type,
      status: 'draft' as PollStatus,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updatePollStatus(
  pollId: string,
  status: PollStatus
): Promise<void> {
  const { error } = await supabase
    .from('polls')
    .update({ status })
    .eq('id', pollId);

  if (error) throw error;
}

export async function deletePoll(pollId: string): Promise<void> {
  const { error } = await supabase.from('polls').delete().eq('id', pollId);

  if (error) throw error;
}

// OPTIONS
export async function getOptionsByPollId(pollId: string): Promise<Option[]> {
  const { data, error } = await supabase
    .from('options')
    .select('*')
    .eq('poll_id', pollId)
    .order('display_order', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createOption(
  pollId: string,
  optionText: string,
  displayOrder: number
): Promise<Option> {
  const { data, error } = await supabase
    .from('options')
    .insert({
      poll_id: pollId,
      option_text: optionText,
      display_order: displayOrder,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteOption(optionId: string): Promise<void> {
  const { error } = await supabase
    .from('options')
    .delete()
    .eq('id', optionId);

  if (error) throw error;
}

// VOTES
export async function createVote(pollId: string, optionId: string): Promise<Vote> {
  const { data, error } = await supabase
    .from('votes')
    .insert({
      poll_id: pollId,
      option_id: optionId,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getVotesByPollId(pollId: string): Promise<Vote[]> {
  const { data, error } = await supabase
    .from('votes')
    .select('*')
    .eq('poll_id', pollId);

  if (error) throw error;
  return data || [];
}

export async function deleteVotesByPollId(pollId: string): Promise<void> {
  const { error } = await supabase
    .from('votes')
    .delete()
    .eq('poll_id', pollId);

  if (error) throw error;
}

// QUESTIONS (Q&A)
export async function createQuestion(
  pollId: string,
  questionText: string
): Promise<Question> {
  const { data, error } = await supabase
    .from('questions')
    .insert({
      poll_id: pollId,
      question_text: questionText,
      upvotes: 0,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getQuestionsByPollId(pollId: string): Promise<Question[]> {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('poll_id', pollId)
    .order('upvotes', { ascending: false })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function upvoteQuestion(questionId: string): Promise<void> {
  const { data: question, error: fetchError } = await supabase
    .from('questions')
    .select('upvotes')
    .eq('id', questionId)
    .single();

  if (fetchError) throw fetchError;

  const { error: updateError } = await supabase
    .from('questions')
    .update({ upvotes: (question?.upvotes || 0) + 1 })
    .eq('id', questionId);

  if (updateError) throw updateError;
}

export async function deleteQuestionsByPollId(pollId: string): Promise<void> {
  const { error } = await supabase
    .from('questions')
    .delete()
    .eq('poll_id', pollId);

  if (error) throw error;
}
