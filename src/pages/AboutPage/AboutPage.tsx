import s from './AboutPage.module.css';

export const AboutPage = () => {
  return (
    <div className={s.wrapper}>
      <div className={s.container}>
        <p className={s.text}>
          The application was made by <br />
          <a href="https://github.com/abeilleee" target="_blank" rel="noopener noreferrer">
            abeilleee
          </a>
          <br />
          as part of the
          <br />
          <a
            href="https://rs.school/courses/reactjs"
            className={s.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            REACT2026Q4
          </a>
          <br />
          course
        </p>
      </div>
    </div>
  );
};
