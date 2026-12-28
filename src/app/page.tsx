import { ProjectCard } from '@/components/ProjectCard';
import { Trip } from '@/components/Trip';
import { email, github, jobs, linkedin, papers, projects, resume, tools } from '@/content';

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to projects
      </a>
      <Trip />
      <main>
        <div className="wrap work" id="work">
          <h2>What I’ve built</h2>
          {projects.slice(0, 2).map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
          <div className="pair">
            {projects.slice(2).map((project) => (
              <ProjectCard key={project.name} project={project} small />
            ))}
          </div>
        </div>

        <div className="words">
          <div className="wrap">
            <p>I write code, manage projects, and pull the occasional all-nighter for ideas I actually believe in.</p>
          </div>
        </div>

        <section className="wrap" id="experience">
          <h2>Every stop so far</h2>
          <ol className="stops">
            {jobs.map((job) => (
              <li key={job.place}>
                <p className="when">{job.when}</p>
                <div>
                  <h3>{job.place}</h3>
                  <p className="role">{job.role}</p>
                </div>
                <p>{job.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="wrap more">
          <section>
            <h2>Published</h2>
            <ul className="papers">
              {papers.map((paper) => (
                <li key={paper.title}>
                  <cite>{paper.title}</cite>
                  <span>{paper.where}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Running things</h2>
            <p>With the innovation council I helped run Hacksprint 4.0 and 5.0, a national hackathon. I was also lead organiser of the 19th ISTE state student convention.</p>
      <p>I entered the MANTHAN business plan competition twice, reaching the top 32 in 2023 and the top 29 in 2024.</p>
          </section>
          <section className="tools">
            <h2>What I use</h2>
            <dl>
              {tools.map((tool) => (
                <div key={tool.kind}>
                  <dt>{tool.kind}</dt>
                  <dd>{tool.list}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>

      <footer id="contact">
        <div className="wrap">
          <h2>Got a stop for me?</h2>
          <p>I’m in Dublin, looking for a job in software, data or machine learning.</p>
          <a className="mail" href={`mailto:${email}`}>
            {email}
          </a>
          <p className="links">
            <a href={resume}>Resume (PDF)</a>
            <a href={linkedin}>LinkedIn</a>
            <a href={github}>GitHub</a>
          </p>
        </div>
      </footer>
    </>
  );
}
