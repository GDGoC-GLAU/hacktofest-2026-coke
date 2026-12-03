import { Link } from 'react-router'

export default function NotFound() {
  return (
    <section className="page-hero notfound">
      <p className="kicker">Error 404</p>
      <h1 className="mega">
        THIS CAN IS
        <br />
        <span className="red-text">EMPTY</span>
      </h1>
      <p className="lead">Someone already drank this page.</p>
      <Link className="btn btn-red" to="/">
        <span>Return to safety</span>
        <i aria-hidden="true">→</i>
      </Link>
    </section>
  )
}
