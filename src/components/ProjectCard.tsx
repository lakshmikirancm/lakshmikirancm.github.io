import type { Project } from '@/content';

export function ProjectCard({ project, small = false }: { project: Project; small?: boolean }) {
  const { name, picture, alt, text, link } = project;
  const words = text.map((line) => <p key={line}>{line}</p>);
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
        </>
      ) : (
        <div className="text">
          <h3>{name}</h3>
          <div>
            {words}
            {link && (
              <p>
                <a href={link.href}>{link.label}</a>
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
