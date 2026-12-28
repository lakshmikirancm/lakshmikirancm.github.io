import { Drive } from './Drive';
import { SetOff } from './SetOff';
import { email, github, linkedin, resume, stops } from '@/content';

export function Trip() {
  return (
    <header id="trip">
      <div className="stage">
        <Drive />
        <nav aria-label="Main">
          <a href="#trip">Lakshmi Kiran</a>
          <a href="#work">Projects</a>
          <a href={resume}>Resume</a>
        </nav>
        <section className="card big on" data-x={0} data-r={480}>
          <h1>I'm Lakshmi. I work with data and build software.</h1>
          <p>I studied in Mandya, worked in Bengaluru and moved to Dublin.</p>
          <SetOff />
        </section>
        {stops.map((stop) => (
          <section className="card" key={stop.at} data-x={stop.at} data-r={stop.reach}>
            <div>
              <p className="w">{stop.where}</p>
              <h2>{stop.title}</h2>
              {stop.text && <p>{stop.text}</p>}
            </div>
          </section>
        ))}
        <section className="card big end" data-x={11130} data-r={500}>
          <h2>Looking for my next stop.</h2>
          <p>I want a job in software, data or machine learning. Keep scrolling for the details.</p>
          <a href={`mailto:${email}`}>Email me</a>
          <a href={github}>GitHub</a>
          <a href={linkedin}>LinkedIn</a>
        </section>
      </div>
    </header>
  );
}
