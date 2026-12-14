/** Read-only member-visible goals. Display selected goal labels without exposing staff-only notes or assessing independent performance. */
import {memberGoalLabels} from "../../../utils/memberGoalsView.js";
import MemberIllustration from "../MemberIllustration.jsx";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
export default function MemberGoalsPanel({profile,displaySettings}){
 const goals=memberGoalLabels(profile?.progressGoals);
 return <section className="af-member-goals" aria-labelledby="af-member-goals-heading"><div className="af-member-goal-heading">{shouldShowVisuals(displaySettings)?<MemberIllustration name="goal"/>:null}<h3 id="af-member-goals-heading">My goals</h3></div><p>These are my current goals. I can ask to change them.</p>{goals.length?<ul>{goals.map((goal,index)=><li key={goal.id??index}>{shouldShowVisuals(displaySettings)?<MemberIllustration name="goal"/>:null}<span>{goal.title}</span></li>)}</ul>:<p>No goals are listed yet. I can choose what matters to me with support.</p>}</section>;
}
