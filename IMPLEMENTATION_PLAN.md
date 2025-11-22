# AI-Powered CV Builder: MVP Implementation Plan

This document outlines the full, detailed implementation plan for the AI-Powered CV Builder MVP. The plan is broken down into chronological, bite-sized tasks and subtasks, incorporating professional engineering and UI/UX design principles.

---

### **Phase 0: Setup & Cleanup (The Foundation)**

**Goal:** Create a clean, stable, and well-structured starting point for the new features.

*   **Task 0.1: Project Reset**
    *   **Subtask 0.1.1:** Delete the `src/app/jobs/` directory.
    *   **Subtask 0.1.2:** Delete the following components: `src/components/output/job-listings.tsx`, `src/components/setup/rapidapi-setup.tsx`.
    *   **Subtask 0.1.3:** Delete the following library files: `src/lib/job-search.ts`, `src/lib/speech-recognition.ts`, `src/lib/whisper.ts`.
    *   **Subtask 0.1.4:** Clean `src/app/page.tsx`, removing all state, logic, and component imports, leaving only the main layout structure.

*   **Task 0.2: Establish Core Architecture**
    *   **Subtask 0.2.1:** Create a new directory `src/context/`.
    *   **Subtask 0.2.2:** Create a new directory `src/types/`.
    *   **Subtask 0.2.3:** Create a new directory `src/components/steps/`.
    *   **Subtask 0.2.4:** In `src/types/`, create `api.ts` and `cv.ts`. Define the initial interfaces for API requests/responses and the `StructuredCv` JSON schema.
    *   **Subtask 0.2.5:** Create a generic `src/components/ErrorBoundary.tsx` component to wrap our application.

---

### **Phase 1: The Stepper Shell & State Management**

**Goal:** Build the non-visual "brain" and "skeleton" of the application.

*   **Task 1.1: Implement Global State Context**
    *   **Subtask 1.1.1:** Create `src/context/CvBuilderContext.tsx`.
    *   **Subtask 1.1.2:** Define the `CvBuilderState` interface and the initial state object.
    *   **Subtask 1.1.3:** Create the `CvBuilderProvider` component.
    *   **Subtask 1.1.4:** Implement the `useCvBuilderState` custom hook to provide a clean abstraction for accessing the context.
    *   **Subtask 1.1.5:** Add a `useEffect` hook inside the provider to load state from local storage on mount.
    *   **Subtask 1.1.6:** Add a second `useEffect` hook to save the state to local storage whenever it changes.

*   **Task 1.2: Build the Stepper Container**
    *   **Subtask 1.2.1:** In `src/app/layout.tsx` or `src/app/page.tsx`, wrap the main application logic with the `<CvBuilderProvider>`.
    *   **Subtask 1.2.2:** Also wrap it with the `<ErrorBoundary>`.
    *   **Subtask 1.2.3:** Create a new component `src/components/stepper/StepperHeader.tsx`. This will read `currentStep` from the context and visually display the user's progress.
    *   **Subtask 1.2.4:** In `src/app/page.tsx`, use the `currentStep` from the context to conditionally render placeholder step components.

*   **Task 1.3: Create Step Navigation**
    *   **Subtask 1.3.1:** In `CvBuilderContext.tsx`, implement the `goToNextStep()` and `goToPreviousStep()` functions.
    *   **Subtask 1.3.2:** Create a `src/components/stepper/StepNavigation.tsx` component. This will contain the "Next" and "Back" buttons and call the appropriate functions from the context.
    *   **Subtask 1.3.3:** Create placeholder files for each step component in `src/components/steps/`: `TemplateSelectionStep.tsx`, `ProfileStep.tsx`, `JobDetailsStep.tsx`, and `RefinementStep.tsx`.

---

### **Phase 2: Building the User Input Steps**

**Goal:** Implement the UI and logic for the first three user-facing steps.

*   **Task 2.1: Implement Step 1: `TemplateSelectionStep.tsx`**
    *   **Subtask 2.1.1:** Design and create static, non-functional UI for the three template choices using `Card` components.
    *   **Subtask 2.1.2:** Add logic to handle selection: on click, update the `selectedTemplate` in the global context and apply a visual "selected" state.
    *   **Subtask 2.1.3:** Integrate the `StepNavigation` component.

*   **Task 2.2: Implement Step 2: `ProfileStep.tsx` (UI & Frontend Logic)**
    *   **Subtask 2.2.1:** Build the UI for the profile picture uploader.
    *   **Subtask 2.2.2:** Build the UI for the CV file uploader, including states for "no file," "uploading," and "file uploaded" (with filename and "Remove" button).
    *   **Subtask 2.2.3:** Add the large `<textarea>` for manual input, connecting its `value` and `onChange` to the context.
    *   **Subtask 2.2.4:** Integrate `StepNavigation`.

*   **Task 2.3: Implement Step 2: Profile Step (Backend Logic)**
    *   **Subtask 2.3.1:** Create the API route `src/app/api/parse-cv/route.ts`.
    *   **Subtask 2.3.2:** In the `ProfileStep.tsx` component, implement the `fetch` call to this API when a user uploads a CV.
    *   **Subtask 2.3.3:** On a successful API response, save the parsed data into the context and update the UI to the "file uploaded" state.

*   **Task 2.4: Implement Step 3: `JobDetailsStep.tsx`**
    *   **Subtask 2.4.1:** Build the UI with text areas for the job description and company URL.
    *   **Subtask 2.4.2:** Connect their `value` and `onChange` to the global context.
    *   **Subtask 2.4.3:** The "Next" button in this step will trigger the AI generation process and transition the user to Step 4. Add logic to show a loading state after it's clicked.

---

### **Phase 3: The AI Core & Refinement Hub**

**Goal:** Implement the most complex part of the application: the AI generation and the interactive refinement UI.

*   **Task 3.1: Create the Main AI Generation API**
    *   **Subtask 3.1.1:** Create the API route `src/app/api/generate-documents/route.ts`.
    *   **Subtask 3.1.2:** This API will accept the `GenerateDocumentsRequest` payload (profile data, job data, template ID).
    *   **Subtask 3.1.3:** Implement the logic to call a company scraper API first.
    *   **Subtask 3.1.4:** Construct the detailed prompt for the LLM, instructing it to return the `StructuredCv` JSON.
    *   **Subtask 3.1.5:** Implement the call to the LLM and return the parsed `GenerateDocumentsResponse`.

*   **Task 3.2: Implement Step 4: `RefinementStep.tsx` (Initial Display)**
    *   **Subtask 3.2.1:** When this component mounts, it should call the `/api/generate-documents` route and show an engaging loading animation.
    *   **Subtask 3.2.2:** On success, store the response in the global context.
    *   **Subtask 3.2.3:** Build the static UI for this step based on the mobile-first tabbed design (or desktop grid), displaying the match score, CV content, cover letter content, and suggested additions.

*   **Task 3.3: Implement the Refinement Chat API**
    *   **Subtask 3.3.1:** Create the lightweight API route `src/app/api/refine-content/route.ts`.
    *   **Subtask 3.3.2:** This API will take the current (structured) CV JSON and a user's text command (e.g., "Add 3 years of Docker experience").
    *   **Subtask 3.3.3:** It will call the LLM with a highly specific prompt to *only modify the relevant part* of the JSON and return the updated JSON object.

*   **Task 3.4: Implement Step 4: `RefinementStep.tsx` (Chat Interaction)**
    *   **Subtask 3.4.1:** Build the chat interface UI.
    *   **Subtask 3.4.2:** Implement the `fetch` call from the chat component to the `/api/refine-content` route.
    *   **Subtask 3.4.3:** On a successful response, update the `generatedResult.cvContent` in the global context. The UI should re-render automatically, showing the user their edit in real-time.

---

### **Phase 4: The Final Output - PDF Generation**

**Goal:** Create the tangible, high-quality PDF that the user can download.

*   **Task 4.1: Create the CV Template Components**
    *   **Subtask 4.1.1:** Create the three presentational template components in `src/components/templates/`: `ClassicTemplate.tsx`, `ModernTemplate.tsx`, and `CreativeTemplate.tsx`.
    *   **Subtask 4.1.2:** Each component will accept the `StructuredCv` JSON object as a prop.
    *   **Subtask 4.1.3:** Style each component with CSS to match its design, ensuring they are responsive and handle the optional profile picture gracefully.

*   **Task 4.2: Implement Client-Side PDF Rendering Logic**
    *   **Subtask 4.2.1:** Add a "Download PDF" button to the `RefinementStep`.
    *   **Subtask 4.2.2:** Install libraries like `html2canvas` and `jspdf`.
    *   **Subtask 4.2.3:** Implement the download logic: render the appropriate template component off-screen, capture it with `html2canvas`, and convert it to a PDF with `jspdf`.

---

### **Phase 5: Final Polish & Review**

**Goal:** Ensure the application is bug-free, visually polished, and ready for users.

*   **Task 5.1: UI/UX Polish**
    *   **Subtask 5.1.1:** Review every step on both mobile and desktop, fixing layout issues and ensuring responsiveness.
    *   **Subtask 5.1.2:** Add subtle animations and transitions to make the UI feel fluid and professional.
    *   **Subtask 5.1.3:** Check all text, placeholders, and notifications for clarity and tone.

*   **Task 5.2: Final Testing and Review**
    *   **Subtask 5.2.1:** Manually test the entire user flow from start to finish with various inputs (e.g., with/without CV, with/without picture, different templates).
    *   **Subtask 5.2.2:** Test all edge cases and error states (e.g., failed API calls, invalid file uploads).
    *   **Subtask 5.2.3:** Perform a final code review to ensure consistency and quality.


