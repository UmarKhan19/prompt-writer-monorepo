# Degrade Gracefully Around Non-Writer Steps

The Prompt Workflow will degrade gracefully when classifier or critic calls fail: classifier failure falls back to writing from the brief, and critic failure returns the writer draft with an internal warning. Writer failure still fails the request because there is no Final Prompt to show.
