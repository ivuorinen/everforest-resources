@AGENTS.md

## Commands

    npm run generate     # Write all theme files
    npm run validate     # Check palette, templates and theme files
    npm run lint         # Biome and EditorConfig
    npm run lint:fix     # Fix what Biome can fix
    npm run test:unit    # Generator, validator, installer and git hook
    npm run test:e2e     # Web demo in three browsers
    npm run ci           # All of the above except generate
    ./verify.sh          # Load the themes in their tools, needs Docker

Run the installer only with a temporary `HOME`, as `tests/install.test.mjs`
does. Without one it writes to the configuration of the user.
