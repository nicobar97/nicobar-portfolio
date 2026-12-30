import { useUI } from "../../shared/i18n";
import "./activity-skeleton.css";

// Use the same seven rows and 53 week columns as GitHub's rolling calendar.
const cells = Array.from({ length: 371 }, (_, index) => <b key={index} />);

export default function ActivitySkeleton() {
  const { t } = useUI();
  return (
    <>
      <p aria-hidden="true" className="loadingLine">
        &nbsp;
      </p>
      <div aria-hidden="true" className="grid loadingCalendar">
        {cells}
      </div>
      <div aria-hidden="true" className="languages loadingLanguages">
        <div className="loadingLine">&nbsp;</div>
        <div className="meter" />
        <div className="languageKey">
          <span className="loadingLine">&nbsp;</span>
        </div>
      </div>
      <div aria-hidden="true" className="overview loadingOverview">
        <div className="overviewBody">
          <div>
            <h3>{t("Activity overview")}</h3>
            <dl>
              {[1, 2, 3].map((key) => (
                <div key={key}>
                  <dt className="loadingLine">&nbsp;</dt>
                  <dd className="loadingLine">&nbsp;</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure>
            <svg viewBox="0 0 300 170">
              <g stroke="currentColor" strokeWidth="2">
                <path d="M150 31V137M97 84H203" />
                <path
                  d="M150 40L194 84L150 128L106 84Z"
                  fill="currentColor"
                  fillOpacity=".4"
                />
              </g>
            </svg>
            <figcaption className="loadingLine">&nbsp;</figcaption>
          </figure>
        </div>
      </div>
    </>
  );
}
