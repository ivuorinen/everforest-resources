# Everforest {{variant}} theme for eza
# Generated from template - do not edit manually

set -gx EZA_COLORS "\
{{ls_colors}}:\
oc={{purple|sgr}}:\
ur={{yellow|sgr}}:\
uw={{red|sgr}}:\
ux=01;{{green|sgr}}:\
ue={{green|sgr}}:\
gr={{yellow|sgr}}:\
gw={{red|sgr}}:\
gx={{green|sgr}}:\
tr={{yellow|sgr}}:\
tw={{red|sgr}}:\
tx={{green|sgr}}:\
su={{orange|sgr}}:\
sf={{orange|sgr}}:\
xa={{gray2|sgr}}:\
sn={{green|sgr}}:\
sb={{gray2|sgr}}:\
df={{aqua|sgr}}:\
ds={{aqua|sgr}}:\
uu={{fg|sgr}}:\
uR={{red|sgr}}:\
un={{orange|sgr}}:\
gu={{fg|sgr}}:\
gR={{red|sgr}}:\
gn={{orange|sgr}}:\
lc={{gray2|sgr}}:\
lm={{yellow|sgr}}:\
ga={{green|sgr}}:\
gm={{blue|sgr}}:\
gd={{red|sgr}}:\
gv={{aqua|sgr}}:\
gt={{purple|sgr}}:\
gi={{gray1|sgr}}:\
gc={{orange|sgr}}:\
Gm={{green|sgr}}:\
Go={{yellow|sgr}}:\
Gc={{green|sgr}}:\
Gd={{yellow|sgr}}:\
xx={{gray1|sgr}}:\
da={{blue|sgr}}:\
in={{purple|sgr}}:\
bl={{aqua|sgr}}:\
hd=04;{{fg|sgr}}:\
lp={{aqua|sgr}}:\
cc={{red|sgr}}:\
bO=04;{{red|sgr}}"

# Alternative aliases for eza with color support
alias ls='eza --color=always --group-directories-first'
alias ll='eza --color=always --group-directories-first --long'
alias la='eza --color=always --group-directories-first --long --all'
alias lt='eza --color=always --group-directories-first --tree'
