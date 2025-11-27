import { z } from 'zod';

export const FormQuestionStyleSchema = z.enum(['text', 'email', 'phone']);

export const FormMessageStepSchema = z.object({
  type: z.literal('message'),
  text: z.string().min(1),
});

export const FormQuestionStepSchema = z.object({
  type: z.literal('question'),
  style: FormQuestionStyleSchema,
  text: z.string().min(1),
  variable: z.string().min(1),
});

export const FormChoiceStepSchema = z.object({
  type: z.literal('choice'),
  text: z.string().min(1),
  options: z.array(z.string().min(1)).min(1),
  variable: z.string().min(1),
});

export const FormEndStepSchema = z.object({
  type: z.literal('end'),
});

export const FormStepSchema = z.discriminatedUnion('type', [
  FormMessageStepSchema,
  FormQuestionStepSchema,
  FormChoiceStepSchema,
  FormEndStepSchema,
]);

export const FormFlowSchema = z.object({
  flowName: z.string().min(1),
  steps: z.array(FormStepSchema).min(1),
});

export type FormFlow = z.infer<typeof FormFlowSchema>;
export type FormStep = z.infer<typeof FormStepSchema>;
export type FormQuestionStyle = z.infer<typeof FormQuestionStyleSchema>;
export type FormMessageStep = z.infer<typeof FormMessageStepSchema>;
export type FormQuestionStep = z.infer<typeof FormQuestionStepSchema>;
export type FormChoiceStep = z.infer<typeof FormChoiceStepSchema>;
export type FormEndStep = z.infer<typeof FormEndStepSchema>;
