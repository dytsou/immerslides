export type PhoneChatProps = {
  title: string;
  incoming: readonly string[];
  outgoing: readonly string[];
  /** How many messages each side shows: the first N of each list. */
  revealed: { incoming: number; outgoing: number };
};
