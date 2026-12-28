import type { Project } from '@/content';

export function ProjectCard({ project, small = false }: { project: Project; small?: boolean }) {
  const { name, picture, alt, text, links = [] } = project;
  const words = text.map((line) => <p key={line}>{line}</p>);
  const more = links.length > 0 && (
    <p className="go">
      {links.map(({ href, label }) => (
        <a key={href} href={href}>
          {label}
        </a>
      ))}
    </p>
  );
  return (
    <article>
      <canvas
        data-at={picture.at}
        data-mid={picture.mid}
        data-close={picture.close}
        data-tall={picture.tall}
        role="img"
        aria-label={alt}
      />
      {small ? (
        <>
          <h3>{name}</h3>
          {words}
          {more}
        </>
      ) : (
        <div className="text">
          <h3>{name}</h3>
          <div>
            {words}
            {more}
          </div>
        </div>
      )}
    </article>
  );
}
