// Fictional, optional practice only. No scoring, documentation or clinical inference.
export const practiceTopics=Object.freeze([
  {
    "id": "money",
    "title": "Money",
    "symbol": "💵",
    "prompt": "You have $5. A snack costs $3. How much is left?",
    "choices": [
      "$2",
      "$3",
      "$5"
    ],
    "answer": 0,
    "hint": "Take 3 away from 5.",
    "explain": "$5 minus $3 leaves $2."
  },
  {
    "id": "shopping",
    "title": "Shopping",
    "symbol": "🛒",
    "prompt": "You want to buy bread. Where can you look first?",
    "choices": [
      "The parking lot",
      "The bread shelf",
      "The receipt"
    ],
    "answer": 1,
    "hint": "Look where the food is sold.",
    "explain": "The bread shelf is a useful place to start."
  },
  {
    "id": "travel",
    "title": "Getting around",
    "symbol": "🚌",
    "prompt": "You are not sure which bus to take. What could help?",
    "choices": [
      "Guess the bus",
      "Ignore the signs",
      "Check the route"
    ],
    "answer": 2,
    "hint": "Find information about where the bus goes.",
    "explain": "Checking the route can help you choose."
  },
  {
    "id": "work",
    "title": "Work skills",
    "symbol": "🧰",
    "prompt": "You do not understand a new work task. What could you say?",
    "choices": [
      "Please show me",
      "I must guess",
      "I cannot ask"
    ],
    "answer": 0,
    "hint": "You can ask for an explanation.",
    "explain": "Asking for a demonstration is a useful option."
  },
  {
    "id": "boundaries",
    "title": "My boundaries",
    "symbol": "✋",
    "prompt": "Someone asks to borrow your item. You want to keep it. What can you say?",
    "choices": [
      "I must say yes",
      "No, thank you",
      "I have no choice"
    ],
    "answer": 1,
    "hint": "You can choose whether to share.",
    "explain": "You can say no to lending your things."
  },
  {
    "id": "home",
    "title": "At home",
    "symbol": "🏠",
    "prompt": "You want to put clean clothes away. What could you do?",
    "choices": [
      "Put them in the trash",
      "Leave them in the washer",
      "Put them in a drawer"
    ],
    "answer": 2,
    "hint": "Think of a place to keep clean clothes.",
    "explain": "A drawer is one place to keep clean clothes."
  },
  {
    "id": "communication",
    "title": "Talking",
    "symbol": "💬",
    "prompt": "Someone did not understand your message. What could you try?",
    "choices": [
      "Show or say it again",
      "Give up every time",
      "Pretend they understood"
    ],
    "answer": 0,
    "hint": "You can use another way to communicate.",
    "explain": "Repeating or showing your message is one option."
  },
  {
    "id": "social",
    "title": "Being with others",
    "symbol": "🤝",
    "prompt": "A friend wants some quiet time. What could you do?",
    "choices": [
      "Keep asking questions",
      "Give them space",
      "Ignore their request"
    ],
    "answer": 1,
    "hint": "People can choose when to talk.",
    "explain": "Giving space respects their choice."
  }
].map(t=>Object.freeze({...t,choices:Object.freeze(t.choices)})));
export function practiceChoices(topic,reduced=false){if(!topic)return [];return topic.choices.map((label,index)=>({label,index})).filter(c=>!reduced||c.index===topic.answer||c.index===(topic.answer+1)%topic.choices.length);}
export function practiceFeedback(topic,index){if(!topic||!Number.isInteger(index)||index<0||index>=topic.choices.length)return null;return index===topic.answer?{correct:true,text:topic.explain}:{correct:false,text:topic.hint};}

/** Keep every topic reachable with two choices per page in reduced-choice mode. */
export function practiceTopicPage(topics, reduced=false, requestedPage=0) {
  const size=reduced?2:Math.max(1,topics.length);
  const pageCount=Math.max(1,Math.ceil(topics.length/size));
  const page=Math.min(pageCount-1,Math.max(0,Number.isInteger(requestedPage)?requestedPage:0));
  return {page,pageCount,items:topics.slice(page*size,(page+1)*size)};
}
