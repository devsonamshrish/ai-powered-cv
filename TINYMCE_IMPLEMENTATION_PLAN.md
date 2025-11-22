# TinyMCE Integration Implementation Plan

## 📋 Overview

This document outlines the comprehensive implementation plan for integrating TinyMCE rich text editor into the AI-Powered CV Builder application. The integration will enhance the user experience by providing professional text editing capabilities for CV content and cover letters.

## 🎯 Goals

1. **Replace plain textareas with TinyMCE** in key editing areas (CV Preview, Cover Letter)
2. **Maintain existing functionality** (PDF generation, AI chat integration, state management)
3. **Ensure seamless integration** with Next.js 15 App Router and React 19
4. **Preserve content formatting** when exporting to PDF
5. **Follow project standards** (modular code, extensive logging, TypeScript)

## 📚 Reference Documentation

- [TinyMCE NPM Projects Documentation](https://www.tiny.cloud/docs/tinymce/latest/npm-projects/)
- TinyMCE React Integration (for React 19 compatibility)
- TinyMCE Configuration Options

## 🔍 Current State Analysis

### Components Using Textareas:
1. **`src/components/output/cv-preview.tsx`** - Main CV editing area (lines 332-338)
2. **`src/components/steps/RefinementStep.tsx`** - Cover letter editing (lines 124-128)
3. **`src/components/forms/job-description-input.tsx`** - Job description input (could benefit from basic formatting)
4. **`src/components/forms/company-goals-input.tsx`** - Company goals input (could benefit from basic formatting)
5. **`src/components/forms/skills-input.tsx`** - Skills input (plain text is appropriate here)

### Key Considerations:
- ✅ PDF generation uses `html2canvas` - needs to handle HTML content from TinyMCE
- ✅ AI chat integration updates CV content - must sync with TinyMCE
- ✅ State management via `CvBuilderContext` - must preserve state flow
- ✅ Dark/light theme support - TinyMCE should respect theme
- ✅ Responsive design - TinyMCE must work on mobile

## 📦 Phase 1: Installation & Setup

### Task 1.1: Install TinyMCE Dependencies
**Priority:** High  
**Estimated Time:** 5 minutes

**Subtask 1.1.1:** Install TinyMCE via npm
```bash
npm install tinymce@^8
```

**Subtask 1.1.2:** Install TinyMCE React wrapper (if needed for React 19 compatibility)
```bash
npm install @tinymce/tinymce-react
```

**Subtask 1.1.3:** Verify installation in `package.json`

**Notes:**
- Using TinyMCE 8 (latest stable version)
- Will use GPL license for open-source compliance (`license_key: 'gpl'`)
- If commercial license needed later, update to `T8LK:...` format

---

### Task 1.2: Configure Next.js for TinyMCE Assets
**Priority:** High  
**Estimated Time:** 15 minutes

**Subtask 1.2.1:** Update `next.config.ts` to handle TinyMCE static assets
- Configure webpack to copy TinyMCE assets to public directory
- Or configure static file serving for TinyMCE skins/icons

**Subtask 1.2.2:** Create TinyMCE configuration utility
- Create `src/lib/tinymce-config.ts`
- Define base configuration options
- Set up license key (GPL for now)
- Configure content CSS for proper rendering

**Subtask 1.2.3:** Set up TinyMCE content CSS
- Create `src/styles/tinymce-content.css` for content rendering
- Ensure styles match CV preview styling
- Support both light and dark themes

**Files to Create:**
- `src/lib/tinymce-config.ts`
- `src/styles/tinymce-content.css`

---

### Task 1.3: Create Reusable TinyMCE Component
**Priority:** High  
**Estimated Time:** 30 minutes

**Subtask 1.3.1:** Create `src/components/ui/rich-text-editor.tsx`
- Wrapper component for TinyMCE
- Handle React 19 compatibility
- Implement proper cleanup on unmount
- Add extensive logging for debugging

**Subtask 1.3.2:** Implement TypeScript interfaces
- Define `RichTextEditorProps` interface
- Include: `value`, `onChange`, `placeholder`, `height`, `toolbar`, `plugins`
- Support custom configuration overrides

**Subtask 1.3.3:** Add error handling and loading states
- Handle TinyMCE initialization errors
- Show loading state while editor loads
- Graceful fallback to textarea if TinyMCE fails

**Subtask 1.3.4:** Implement theme detection
- Integrate with `next-themes` to detect dark/light mode
- Update TinyMCE skin based on theme
- Listen for theme changes and update editor

**Files to Create:**
- `src/components/ui/rich-text-editor.tsx`

**Files to Modify:**
- `src/lib/tinymce-config.ts` (add theme support)

---

## 🎨 Phase 2: Integration with CV Preview

### Task 2.1: Replace Textarea in CV Preview
**Priority:** High  
**Estimated Time:** 45 minutes

**Subtask 2.1.1:** Update `src/components/output/cv-preview.tsx`
- Import `RichTextEditor` component
- Replace `<textarea>` with `<RichTextEditor>`
- Maintain all existing props and callbacks

**Subtask 2.1.2:** Configure TinyMCE for CV editing
- Toolbar: Basic formatting (bold, italic, underline, headings, lists, links)
- Plugins: `lists`, `link`, `autolink`, `wordcount`
- Height: Match current textarea height (600px min)
- Content style: Match CV preview styling

**Subtask 2.1.3:** Update `handleTextChange` function
- Ensure TinyMCE `onChange` event properly updates state
- Maintain compatibility with `onCvUpdate` callback
- Preserve existing state management flow

**Subtask 2.1.4:** Test AI chat integration
- Verify chat updates reflect in TinyMCE editor
- Ensure content syncs bidirectionally
- Test with various content formats

**Files to Modify:**
- `src/components/output/cv-preview.tsx`

**Logging Points:**
- ✅ TinyMCE initialization
- ✅ Content changes
- ✅ AI chat updates
- ✅ State synchronization

---

### Task 2.2: Update PDF Generation for HTML Content
**Priority:** High  
**Estimated Time:** 60 minutes

**Subtask 2.2.1:** Modify `handleDownloadPDF` function
- Get HTML content from TinyMCE instead of plain text
- Use `editor.getContent()` API to retrieve formatted HTML
- Preserve formatting in PDF generation

**Subtask 2.2.2:** Update PDF rendering logic
- Modify `html2canvas` to handle HTML content properly
- Ensure TinyMCE content CSS is applied during PDF generation
- Test with various formatting (bold, lists, headings)

**Subtask 2.2.3:** Update hidden div for PDF generation
- Change from plain text to HTML rendering
- Apply TinyMCE content CSS to hidden div
- Ensure proper styling for PDF export

**Subtask 2.2.4:** Test PDF generation
- Test with formatted content (bold, italic, lists)
- Verify multi-page PDFs work correctly
- Ensure fallback text-based PDF still works

**Files to Modify:**
- `src/components/output/cv-preview.tsx` (PDF generation logic)

**Logging Points:**
- ✅ PDF generation start
- ✅ HTML content retrieval
- ✅ Canvas rendering
- ✅ PDF creation success/failure

---

## ✍️ Phase 3: Integration with Cover Letter

### Task 3.1: Replace Textarea in Cover Letter
**Priority:** Medium  
**Estimated Time:** 30 minutes

**Subtask 3.1.1:** Update `src/components/steps/RefinementStep.tsx`
- Import `RichTextEditor` component
- Replace cover letter `<Textarea>` with `<RichTextEditor>`
- Maintain state management via `updateGeneratedResult`

**Subtask 3.1.2:** Configure TinyMCE for cover letter
- Similar toolbar to CV (professional formatting)
- Height: 300px (match current min-height)
- Focus on readability and professional appearance

**Subtask 3.1.3:** Test cover letter editing
- Verify state updates work correctly
- Test with AI-generated content
- Ensure formatting persists

**Files to Modify:**
- `src/components/steps/RefinementStep.tsx`

**Logging Points:**
- ✅ Cover letter editor initialization
- ✅ Content updates
- ✅ State synchronization

---

## 🎛️ Phase 4: Optional Enhancements

### Task 4.1: Enhanced Job Description Input (Optional)
**Priority:** Low  
**Estimated Time:** 30 minutes

**Subtask 4.1.1:** Consider adding basic formatting to job description input
- Simple toolbar (bold, italic, lists)
- Helpful for users who want to format job descriptions
- Keep it minimal to avoid distraction

**Decision Point:** Evaluate if this adds value or complexity

---

### Task 4.2: Company Goals Input Enhancement (Optional)
**Priority:** Low  
**Estimated Time:** 30 minutes

**Subtask 4.2.1:** Consider basic formatting for company goals
- Similar to job description
- Minimal toolbar
- Optional feature

**Decision Point:** Evaluate user needs

---

### Task 4.3: Advanced TinyMCE Features (Future)
**Priority:** Low  
**Estimated Time:** Variable

**Potential Features:**
- Spell checking plugin
- Word count display
- Custom toolbar buttons
- Table support (if needed for CVs)
- Image upload support (for inline images)

**Note:** Implement only if user feedback indicates need

---

## 🧪 Phase 5: Testing & Validation

### Task 5.1: Functional Testing
**Priority:** High  
**Estimated Time:** 45 minutes

**Subtask 5.1.1:** Test CV Preview Editor
- ✅ Editor loads correctly
- ✅ Content displays properly
- ✅ Editing works (bold, italic, lists, etc.)
- ✅ AI chat updates sync correctly
- ✅ State management works
- ✅ PDF generation works with formatted content

**Subtask 5.1.2:** Test Cover Letter Editor
- ✅ Editor loads correctly
- ✅ Content displays properly
- ✅ Editing works
- ✅ State management works

**Subtask 5.1.3:** Test Theme Switching
- ✅ Dark mode works
- ✅ Light mode works
- ✅ Theme changes update editor appearance
- ✅ Content remains visible in both themes

**Subtask 5.1.4:** Test Responsive Design
- ✅ Mobile view works
- ✅ Tablet view works
- ✅ Desktop view works
- ✅ Editor toolbar adapts to screen size

---

### Task 5.2: Edge Cases & Error Handling
**Priority:** High  
**Estimated Time:** 30 minutes

**Subtask 5.2.1:** Test Error Scenarios
- ✅ TinyMCE fails to load (fallback to textarea)
- ✅ Invalid HTML content handling
- ✅ Large content handling
- ✅ Network issues during initialization

**Subtask 5.2.2:** Test Content Migration
- ✅ Existing plain text CVs load correctly
- ✅ Content conversion from text to HTML
- ✅ Backward compatibility

**Subtask 5.2.3:** Test Performance
- ✅ Editor initialization speed
- ✅ Large document editing performance
- ✅ Memory usage

---

### Task 5.3: Cross-Browser Testing
**Priority:** Medium  
**Estimated Time:** 30 minutes

**Test Browsers:**
- ✅ Chrome/Edge (Chromium)
- ✅ Firefox
- ✅ Safari (if available)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

## 📝 Phase 6: Documentation & Standards

### Task 6.1: Update LEARNINGS-AND-STANDARDS.md
**Priority:** Medium  
**Estimated Time:** 20 minutes

**Subtask 6.1.1:** Document TinyMCE Integration Standards
- Configuration approach
- Component usage patterns
- Theme integration
- State management patterns
- PDF generation with HTML content

**Subtask 6.1.2:** Document Best Practices
- When to use TinyMCE vs plain textarea
- Toolbar configuration guidelines
- Content CSS guidelines
- Performance considerations

**Files to Create/Modify:**
- `LEARNINGS-AND-STANDARDS.md`

---

### Task 6.2: Code Comments & Documentation
**Priority:** Medium  
**Estimated Time:** 15 minutes

**Subtask 6.2.1:** Add extensive comments
- Explain TinyMCE initialization
- Document configuration options
- Explain integration points
- Add "why" comments per user requirements

**Subtask 6.2.2:** Update component JSDoc
- Document props and interfaces
- Add usage examples
- Document edge cases

---

## 🚀 Implementation Order

### Week 1: Foundation
1. **Day 1:** Phase 1 (Installation & Setup)
   - Install dependencies
   - Configure Next.js
   - Create base components

2. **Day 2:** Phase 2 (CV Preview Integration)
   - Integrate TinyMCE in CV preview
   - Update PDF generation
   - Test thoroughly

### Week 2: Expansion & Polish
3. **Day 3:** Phase 3 (Cover Letter Integration)
   - Integrate in cover letter
   - Test integration

4. **Day 4:** Phase 5 (Testing)
   - Comprehensive testing
   - Bug fixes
   - Performance optimization

5. **Day 5:** Phase 6 (Documentation)
   - Update standards document
   - Add comments
   - Final review

---

## 🔧 Technical Specifications

### TinyMCE Configuration

**Base Configuration:**
```typescript
{
  license_key: 'gpl', // GPL license for open source
  selector: '#editor-id',
  height: 600,
  menubar: false,
  plugins: ['lists', 'link', 'autolink', 'wordcount'],
  toolbar: 'bold italic underline | bullist numlist | link',
  content_style: '...', // Match CV preview styling
  skin: 'oxide', // or 'oxide-dark' for dark mode
  content_css: '/tinymce-content.css',
  branding: false,
  promotion: false,
}
```

### Component Structure

```
src/
├── components/
│   └── ui/
│       └── rich-text-editor.tsx    # Reusable TinyMCE wrapper
├── lib/
│   └── tinymce-config.ts           # TinyMCE configuration utilities
└── styles/
    └── tinymce-content.css          # Content rendering styles
```

### State Management

- **CV Content:** Managed via `CvBuilderContext` → `generatedResult.cvContent`
- **Cover Letter:** Managed via `CvBuilderContext` → `generatedResult.coverLetterContent`
- **TinyMCE Integration:** Component-level state for editor instance, synced with context

---

## ⚠️ Risks & Mitigation

### Risk 1: React 19 Compatibility
**Risk:** TinyMCE React wrapper may not fully support React 19  
**Mitigation:** 
- Test thoroughly during Phase 1
- Use direct TinyMCE initialization if wrapper fails
- Monitor TinyMCE GitHub for React 19 support updates

### Risk 2: PDF Generation with HTML
**Risk:** HTML content may not render correctly in PDF  
**Mitigation:**
- Test extensively with various formatting
- Maintain fallback to text-based PDF
- Use proper CSS for PDF rendering

### Risk 3: Performance with Large Content
**Risk:** TinyMCE may be slow with very long CVs  
**Mitigation:**
- Implement content length limits if needed
- Optimize toolbar (remove unused plugins)
- Monitor performance during testing

### Risk 4: Theme Integration
**Risk:** TinyMCE may not match app theme perfectly  
**Mitigation:**
- Customize TinyMCE skin CSS
- Test in both light and dark modes
- Adjust content CSS to match

---

## ✅ Success Criteria

1. ✅ TinyMCE successfully replaces textareas in CV Preview and Cover Letter
2. ✅ All existing functionality works (PDF generation, AI chat, state management)
3. ✅ Content formatting is preserved in PDF exports
4. ✅ Theme switching works correctly
5. ✅ Responsive design maintained
6. ✅ No performance degradation
7. ✅ Comprehensive error handling
8. ✅ Code follows project standards (modular, logged, commented)

---

## 📚 Resources

- [TinyMCE NPM Installation Guide](https://www.tiny.cloud/docs/tinymce/latest/npm-projects/)
- [TinyMCE React Integration](https://www.tiny.cloud/docs/tinymce/latest/react-ref/)
- [TinyMCE Configuration Options](https://www.tiny.cloud/docs/tinymce/latest/configure/)
- [TinyMCE Content CSS Guide](https://www.tiny.cloud/docs/tinymce/latest/content-css/)

---

## 🎯 Next Steps

1. **Review this plan** with the team/user
2. **Confirm license approach** (GPL vs Commercial)
3. **Start with Phase 1** (Installation & Setup)
4. **Iterate based on testing** results
5. **Document learnings** in LEARNINGS-AND-STANDARDS.md

---

**Last Updated:** [Current Date]  
**Status:** Ready for Implementation  
**Estimated Total Time:** 8-10 hours



