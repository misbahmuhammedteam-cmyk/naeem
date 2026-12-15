import type { BilingualText, LanguageMode } from '../types/presentation';

interface BiTextProps {
  text: BilingualText;
  lang?: LanguageMode;
  primaryClassName?: string;
  secondaryClassName?: string;
  inline?: boolean;
}

export function BiText({ text, primaryClassName = '' }: BiTextProps) {
  return <span className={`font-ml ${primaryClassName}`}>{text.ml}</span>;
}
