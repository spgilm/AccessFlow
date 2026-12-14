/** Optional personal-space route. Displays configured preferences, goals,
 * check-ins and reward choices. Records remain owned by the parent; callbacks
 * represent explicit member actions. No play or progress state is stored here.
 */
import StudentAboutMePanel from "./StudentAboutMePanel.jsx";
import StudentCheckInPanel from "./StudentCheckInPanel.jsx";
import StudentRewardPanel from "./StudentRewardPanel.jsx";
import MemberGoalsPanel from "./MemberGoalsPanel.jsx";
import ProgressSummary from "../../shared/ProgressSummary.jsx";

export default function MemberPersonalSpace({profile,aboutMeProfile,displaySettings,onRecordCheckIn,reinforcementSettings,onRequestReward,activities}){
 return (
 <section className="student-tab-screen student-profile-screen" aria-labelledby="student-profile-heading">
          <div className="focus-header compact-focus-header">
            <h2 id="student-profile-heading">My space</h2>
            <p>Things that matter to me and support I can choose.</p>
          </div>

          {displaySettings?.showAboutMePanel !== false ? (
            <StudentAboutMePanel
              profile={profile}
              aboutMeProfile={aboutMeProfile}
              displaySettings={displaySettings}
            />
          ) : null}

          {displaySettings?.showCheckIn !== false ? (
            <StudentCheckInPanel onRecordCheckIn={onRecordCheckIn} displaySettings={displaySettings}/>
          ) : null}

          {displaySettings?.showRewardBoard !== false ? (
            <StudentRewardPanel
              displaySettings={displaySettings}
              reinforcementSettings={reinforcementSettings}
              onRequestReward={onRequestReward}
            />
          ) : null}

          {displaySettings?.showProgress !== false ? <MemberGoalsPanel profile={profile} displaySettings={displaySettings}/>:null}
          {displaySettings?.showProgress !== false ? (
            <ProgressSummary activities={activities} />
          ) : null}
        </section>
 );
}
