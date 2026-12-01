import { useState } from 'react'
import hero from '../assets/hero.png'
import { gamesList } from '../games/games'
import { Link } from 'react-router'
import { HugeiconsIcon } from '@hugeicons/react'

export default function Footer() {
  const [formInput, setFormInput] = useState({
    name: "",
    email: "",
    purpose: "",
    customPurpose: "",
    message: ""
  })

  const handleForm = (e) => {
    const { name, value } = e.target;
    setFormInput((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  const formSubmit = () => {

  }

  return (
    <footer>
      <div>
        <img src={hero} className='footer-hero' />
      </div>
      <div>
        <div className='game-lib'>
          <h2>Our Games</h2>
          <ul>
            { Object.entries(gamesList).map(([slug, {name, component, icon: Icon}]) => (
              <li key={slug}><Link to={`/games/${slug}`} >{<HugeiconsIcon icon={Icon} />} {name}</Link></li>
            ))}
          </ul>
        </div>
        <div className='feedback-form'>
          <h2>Feedback Form</h2>
          <form>
            <label>
              <span>Name:</span>
              <input type="text" placeholder="John Doe" name="name" value={formInput.name} onChange={handleForm} />
            </label>
            <label>
              <span>Email:</span>
              <input type='email' placeholder='jd@example.com' name='email' value={formInput.email} onChange={handleForm} />
            </label>
            <label>
              <span>Purpose:</span>
              <select name='purpose' onChange={handleForm}>
                <option value="">--Please choose an option--</option>
                <option value="feature">Feature Request</option>
                <option value="bug">Bug Report</option>
                <option value="business">Business</option>
                <option value="other">Other</option>
              </select>
            </label>
            {formInput.purpose === 'other' &&
              <label>
                <span>Other:</span>
                <input type='text' name="customPurpose" value={formInput.customPurpose} onChange={handleForm} />
              </label>}
            <label>
              <span>Message:</span>
              <textarea rows="8" name='message' value={formInput.message} onChange={handleForm}></textarea>
            </label>
            <button onClick={formSubmit}>Submit</button>
          </form>
        </div>
      </div>
    </footer>
  )
}