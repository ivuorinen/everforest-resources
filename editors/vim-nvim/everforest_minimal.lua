-- Selects one of the generated everforest-* colorschemes, which have to be in a
-- colors directory of the runtime path.

local M = {}

--- @param options? { variant?: "dark"|"light", contrast?: "hard"|"medium"|"soft" }
function M.setup(options)
    options = options or {}
    local variant = options.variant or "dark"
    local contrast = options.contrast or "medium"
    vim.cmd.colorscheme(("everforest-%s-%s"):format(variant, contrast))
end

return M
