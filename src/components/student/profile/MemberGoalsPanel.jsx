import {memberGoalLabels} from "../../../utils/memberGoalsView.js";
export default function MemberGoalsPanel({profile}){
 const goals=memberGoalLabels(profile?.progressGoals);
 return <section className="af-member-goals" aria-labelledby="af-member-goals-heading"><h3 id="af-member-goals-heading">Things I am working on</h3><p>These are my current goals. I can ask to change them.</p>{goals.length?<ul>{goals.map((goal,index)=><li key={goal.id??index}>{goal.title}</li>)}</ul>:<p>No goals are listed yet. I can choose what matters to me with support.</p>}</section>;
}
