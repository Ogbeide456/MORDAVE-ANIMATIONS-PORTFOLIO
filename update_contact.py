import re # Import Python module

with open('components/PortfolioContent.tsx', 'r', encoding='utf-8') as f: # Open file context
    content = f.read() # Python script statement

# Add emailjs import near top if not present
if "emailjs" not in content: # Conditional branch
    content = 'import emailjs from "@emailjs/browser";\n' + content # Python script statement

# Replace contact form section
old_form = '''          <form className="contact-form">
            <div className="contact-field">
              <label htmlFor="name">Name</label>
              <input type="text" name="name" id="name" placeholder="Enter your Name" required />
            </div>
            <div className="contact-field">
              <label htmlFor="email">Email</label>
              <input type="email" name="email" id="email" placeholder="Enter your Email-address" required />
            </div>
            <div className="contact-field">
              <label htmlFor="message">Message</label>
              <textarea name="message" id="message" placeholder="Enter your Message" required></textarea>
            </div>
            <button type="submit" className="contact-submit">Submit</button>
          </form>'''

new_form = '''          <form ref={formRef} onSubmit={handleSubmitContact} className="contact-form">
            <div className="contact-field">
              <div className="flex justify-between items-center">
                <label htmlFor="name">Name</label>
                {nameError && <span className="text-xs text-red-500 font-medium">Pls enter the correct name</span>}
              </div>
              <input 
                type="text" 
                name="from_name" 
                id="name" 
                value={nameVal}
                onChange={(e) => { setNameVal(e.target.value); setNameError(""); }}
                placeholder="Enter your Name" 
                required 
              />
            </div>
            <div className="contact-field">
              <div className="flex justify-between items-center">
                <label htmlFor="email">Email</label>
                {emailError && <span className="text-xs text-red-500 font-medium">Enter a correct email address</span>}
              </div>
              <input 
                type="email" 
                name="reply_to" 
                id="email" 
                value={emailVal}
                onChange={(e) => { setEmailVal(e.target.value); setEmailError(""); }}
                placeholder="Enter your Email-address" 
                required 
              />
            </div>
            <div className="contact-field">
              <label htmlFor="message">Message</label>
              <textarea name="message" id="message" placeholder="Enter your Message" required></textarea>
            </div>
            {submitStatus && <p className="text-sm font-medium text-center text-secondary">{submitStatus}</p>}
            <button type="submit" disabled={isSubmitting} className="contact-submit disabled:opacity-50">
              {isSubmitting ? "Sending..." : "Submit"}
            </button>
          </form>'''

if old_form in content: # Conditional branch
    content = content.replace(old_form, new_form) # Python script statement
else: # Fallback branch
    print("Warning: old_form not exact match") # Print status message

# Add state variables inside PortfolioContent component
state_insertion = '  const [dbProjects, setDbProjects] = useState<any[]>([]);' # Python script statement
new_states = '''  const [dbProjects, setDbProjects] = useState<any[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const [nameVal, setNameVal] = useState("");
  const [emailVal, setEmailVal] = useState("");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("");

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    setNameError("");
    setEmailError("");
    setSubmitStatus("");

    // Validate name: no numbers allowed
    if (/\d/.test(nameVal)) {
      setNameError("Pls enter the correct name");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      setEmailError("Enter a correct email address");
      return;
    }

    setIsSubmitting(true);
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_rhxdv1q";
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_q4kl4fo";
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "uTfsYIgmUHgKtHNF6";

    emailjs.sendForm(serviceId, templateId, formRef.current!, publicKey)
      .then(() => {
        setSubmitStatus("Message sent successfully!");
        setIsSubmitting(false);
        setNameVal("");
        setEmailVal("");
        if (formRef.current) formRef.current.reset();
      })
      .catch((err) => {
        setSubmitStatus("Failed to send message. Please try again.");
        setIsSubmitting(false);
        console.error(err);
      });
  };'''

if state_insertion in content: # Conditional branch
    content = content.replace(state_insertion, new_states) # Python script statement

with open('components/PortfolioContent.tsx', 'w', encoding='utf-8') as f: # Open file context
    f.write(content) # Python script statement
print("Updated PortfolioContent.tsx successfully") # Print status message
