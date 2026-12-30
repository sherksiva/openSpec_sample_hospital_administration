type PageHeadingProps = {
  eyebrow: string
  title: string
  description: string
}

function PageHeading({ eyebrow, title, description }: PageHeadingProps) {
  return (
    <section className="page-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  )
}

export default PageHeading
