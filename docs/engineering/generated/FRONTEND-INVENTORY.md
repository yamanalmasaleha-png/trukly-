# Code Registry — Frontend Screens, DOM, Storage & CSS Inventory

> [!NOTE]
> **Machine-Generated Reference Inventory** — Do not hand-edit. Regenerate via `npm run registry:docs` (`node tools/code-registry/cli.mjs generate-docs`).
> - **Repository**: `https://github.com/yamanalmasaleha-png/trukly-`
> - **Provenance Mode**: `committed_source_digest` *(branch/detached-HEAD invariant; commit-bound runs use `npm run registry:scan -- --include-timestamp`)*
> - **Generator**: `biteshark-code-registry@2.0.0` (`biteshark.code-registry.v2`)
> - **Source Analysis Digest**: `04a4fb94035f1c8cef4cf992b6fecb5f051b51bd3f60b4cfc5398ce4844a6897`
> - **Analysis Scope & Limits**: Static AST, HTML, CSS, and SQL analysis without executing application modules. Relationships distinguish confirmed_static, documented_wrapper, inferred_candidate, and dynamic_unresolved; static analysis does not prove runtime behavioral correctness.

## HTML Document: [public/admin.html](../../../public/admin.html)

### Stylesheet Load Order (2)

1. `/admin.css` (L12)
2. `/admin-style-guide.css` (L13)

### Script Load Order (4)

1. `/diagnostics-client.js` (L1149)
2. `/auth-client.js` (L1150)
3. `/admin.js` (L1151)
4. `/admin-style-guide.js` (L1152)

### Static `data-*` Attributes (6)

`data-acct-tab`, `data-goto`, `data-iss-queue`, `data-mod-queue`, `data-section`, `data-subfilter`

### Static HTML Element IDs (298)

`#adminShell` (L16), `#adminRoleBadge` (L33), `#vpCustomerPreviewBtn` (L39), `#vpTestCustomerBtn` (L40), `#vpVendorSelect` (L42), `#vpVendorPreviewBtn` (L45), `#vpActOnBehalfBtn` (L46), `#adminUserEmail` (L52), `#adminUserSub` (L53), `#adminSignOutBtn` (L56), `#badgeApplications` (L69), `#badgeVendors` (L74), `#badgeInvitations` (L79), `#badgeModeration` (L84), `#badgeIssues` (L89), `#badgeReadiness` (L94), `#badgeFeatures` (L99), `#navStyleGuideBtn` (L101), `#badgeStyleGuide` (L104), `#badgeDiagnostics` (L113), `#adminMain` (L121), `#adminLaunchReminderBanner` (L122), `#launchReminderHeadline` (L125), `#launchReminderSubnote` (L126), `#launchReminderOpenReadinessBtn` (L129), `#adminGlobalBanner` (L134), `#sec-overview` (L137), `#heading-overview` (L141), `#refreshOverviewBtn` (L144), `#overviewLoading` (L147), `#overviewError` (L148), `#overviewCards` (L150), `#ovPendingApps` (L153), `#ovModRecApps` (L154), `#ovPendingInvites` (L158), `#ovFlaggedComments` (L163), `#ovCommentsBreakdown` (L164), `#ovOpenIssues` (L168), `#ovOverdueIssues` (L169), `#ovRestrictedVendors` (L173), `#ovVendorsBreakdown` (L174), `#ovReadinessCard` (L176), `#ovUnresolvedReadiness` (L178), `#ovReadinessSub` (L179), `#ovHealthStatus` (L183), `#ovHealthSub` (L184), `#overviewRoleNotice` (L188), `#overviewRoleDescription` (L190), `#sec-applications` (L218), `#heading-applications` (L222), `#refreshAppsBtn` (L225), `#appsFilterForm` (L228), `#appsStatusFilter` (L230), `#appsRecFilter` (L241), `#appsSearchInput` (L250), `#appsListState` (L257), `#appsList` (L258), `#appsPager` (L259), `#appsDetailPane` (L261), `#sec-vendors` (L268), `#heading-vendors` (L272), `#refreshVendorsBtn` (L275), `#vendorsFilterForm` (L278), `#vendorsStatusFilter` (L280), `#vendorsOwnershipFilter` (L289), `#vendorsVerifiedFilter` (L298), `#vendorsTownFilter` (L306), `#vendorsSearchInput` (L309), `#vendorsListState` (L316), `#vendorsList` (L317), `#vendorsPager` (L318), `#vendorsDetailPane` (L320), `#sec-accounts` (L327), `#heading-accounts` (L331), `#refreshAccountsBtn` (L334), `#testCustomerSandboxPanel` (L337), `#testCustomerStatusLine` (L342), `#tcOpenProfileBtn` (L346), `#tcOpenDiscoverBtn` (L347), `#tcSeedSampleBtn` (L348), `#tcResetDataBtn` (L349), `#tcExitSessionBtn` (L350), `#inviteCreateForm` (L356), `#invEmail` (L358), `#invRole` (L361), `#invVendorWrap` (L369), `#invVendorId` (L370), `#invNote` (L375), `#invSubmitBtn` (L378), `#invTopAuthorityNotice` (L381), `#invModElevationNotice` (L384), `#invResultBox` (L387), `#acctInvitationsView` (L395), `#invFilterForm` (L396), `#invStatusFilter` (L398), `#invRoleFilter` (L410), `#invListState` (L421), `#invList` (L422), `#invPager` (L423), `#acctDirectoryView` (L426), `#accountsFilterForm` (L427), `#acctRoleFilter` (L429), `#acctStatusFilter` (L438), `#acctSearchInput` (L445), `#acctListState` (L451), `#acctList` (L452), `#acctPager` (L453), `#acctDetailPane` (L455), `#sec-moderation` (L463), `#heading-moderation` (L467), `#refreshModBtn` (L470), `#modFilterForm` (L480), `#modStatusFilter` (L482), `#modVendorFilter` (L491), `#modAuthorFilter` (L494), `#modReasonFilter` (L497), `#modDateFrom` (L500), `#modDateTo` (L503), `#modSearchInput` (L506), `#modListState` (L513), `#modList` (L514), `#modPager` (L515), `#modDetailPane` (L517), `#sec-issues` (L524), `#heading-issues` (L528), `#refreshIssuesBtn` (L531), `#issuesQueueTabs` (L534), `#issuesFilterForm` (L544), `#issuesStatusFilter` (L546), `#issuesSeverityFilter` (L558), `#issuesUrgencyFilter` (L567), `#issuesReporterTypeFilter` (L577), `#issuesCategoryFilter` (L584), `#issuesVendorFilter` (L603), `#issuesDateFrom` (L606), `#issuesDateTo` (L609), `#issuesOverdueOnly` (L612), `#issuesSearchInput` (L616), `#issuesListState` (L623), `#issuesList` (L624), `#issuesPager` (L625), `#issuesDetailPane` (L627), `#sec-readiness` (L634), `#heading-readiness` (L638), `#refreshReadinessBtn` (L643), `#readinessSummaryStrip` (L647), `#rsUnresolvedCritical` (L648), `#rsPendingDecision` (L649), `#rsNeedsReReview` (L650), `#rsLegallyApproved` (L651), `#rsVisibleTotal` (L652), `#readinessFilterForm` (L659), `#readinessCategoryFilter` (L661), `#readinessStatusFilter` (L672), `#readinessCriticalOnly` (L687), `#readinessSearchInput` (L691), `#readinessListState` (L698), `#readinessList` (L699), `#readinessDetailPane` (L701), `#sec-features` (L708), `#heading-features` (L712), `#refreshFeaturesBtn` (L715), `#fcLiveStatus` (L718), `#fcLiveError` (L719), `#fcRoleAndPropagationCard` (L721), `#fcPropagationNote` (L725), `#fcRolePermissionNote` (L726), `#featuresFilterForm` (L735), `#fcStatusFilter` (L737), `#fcImplFilter` (L747), `#fcSearchInput` (L757), `#featuresLoading` (L762), `#featuresList` (L763), `#fcProtectedEssentialsPanel` (L765), `#fcProtectedList` (L768), `#fcHistoryPanel` (L771), `#fcHistoryWrap` (L773), `#sec-audit` (L778), `#heading-audit` (L782), `#refreshAuditBtn` (L785), `#auditFilterForm` (L788), `#auditActionFilter` (L790), `#auditVendorFilter` (L793), `#auditActorFilter` (L796), `#auditListState` (L801), `#auditList` (L802), `#auditPager` (L803), `#sec-diagnostics` (L807), `#heading-diagnostics` (L811), `#diagCreateSyntheticBtn` (L815), `#diagRunCleanupBtn` (L816), `#refreshDiagnosticsBtn` (L817), `#diagReleaseStrip` (L821), `#diagSummaryRow` (L825), `#diagFilterForm` (L827), `#diagSearchInput` (L829), `#diagWindowFilter` (L832), `#diagSeverityFilter` (L841), `#diagComponentFilter` (L850), `#diagFeatureFilter` (L859), `#diagTriageFilter` (L888), `#diagReleaseFilter` (L898), `#diagIncludeSynthetic` (L901), `#diagListState` (L909), `#diagList` (L910), `#diagPager` (L911), `#diagDetailPane` (L913), `#sec-health` (L920), `#heading-health` (L924), `#refreshHealthBtn` (L927), `#healthContent` (L929), `#sec-style-guide` (L935), `#heading-style-guide` (L939), `#sgHeaderUploadGitBtn` (L943), `#refreshStyleGuideBtn` (L944), `#sgWorkspaceLoading` (L948), `#sgWorkspaceError` (L949), `#sgWorkspaceBody` (L951), `#sgProgressSummaryCard` (L952), `#sgCategoryRailList` (L957), `#sgMainColumn` (L960), `#sgStickySaveBar` (L963), `#sgDirtyCountLabel` (L964), `#sgDiscardAllDirtyBtn` (L966), `#sgSaveAllDirtyBtn` (L967), `#sgDecisionRefDatalist` (L972), `#aobModal` (L979), `#aobForm` (L980), `#aobModalTitle` (L982), `#aobVendorDisplay` (L985), `#aobReasonInput` (L988), `#aobError` (L990), `#aobCancelBtn` (L992), `#featureConfirmModal` (L999), `#fcConfirmTitle` (L1002), `#fcConfirmLead` (L1003), `#fcConfirmTransitionSummary` (L1004), `#fcConfirmConsequences` (L1007), `#fcConfirmReason` (L1010), `#fcConfirmError` (L1012), `#fcConfirmCancelBtn` (L1014), `#fcConfirmSubmitBtn` (L1015), `#invActionModal` (L1021), `#invActionForm` (L1022), `#invActionKicker` (L1023), `#invActionTitle` (L1024), `#invActionSummary` (L1025), `#invActionReason` (L1027), `#invActionError` (L1029), `#invActionCancelBtn` (L1031), `#invActionSubmitBtn` (L1032), `#invHistoryModal` (L1037), `#invHistoryTitle` (L1040), `#invHistoryBody` (L1041), `#invHistoryCloseBtn` (L1043), `#sgHostedDocModal` (L1049), `#sgHostedDocTitle` (L1052), `#sgHostedDocSelect` (L1055), `#sgHostedDocModeBtn` (L1058), `#sgHostedDocDownloadBtn` (L1059), `#sgHostedDocMeta` (L1062), `#sgHostedDocBody` (L1063), `#sgHostedDocCloseBtn` (L1065), `#sgOverwriteConfirmModal` (L1071), `#sgOverwriteModalKicker` (L1073), `#sgOverwriteModalTitle` (L1074), `#sgOverwriteModalLead` (L1075), `#sgOverwriteSummaryGrid` (L1076), `#sgOverwriteDiffBox` (L1077), `#sgOverwriteModalError` (L1078), `#sgOverwriteCancelBtn` (L1081), `#sgOverwriteDenyBtn` (L1082), `#sgOverwriteConfirmBtn` (L1084), `#sgPushRepoModal` (L1090), `#sgPushRepoForm` (L1091), `#sgPushRepoTitle` (L1093), `#sgPushSummaryCallout` (L1094), `#sgPushMetricsGrid` (L1095), `#sgPushChangedItemsWrap` (L1096), `#sgPushRemoteOverwriteBanner` (L1098), `#sgPushRemoteOverwriteTitle` (L1099), `#sgPushRemoteOverwriteBody` (L1100), `#sgPushRemoteDenyBtn` (L1102), `#sgPushRemoteConfirmBtn` (L1103), `#sgPushBranchSelect` (L1109), `#sgPushCommitMessage` (L1112), `#sgPushCustomBranchWrap` (L1116), `#sgPushCustomBranchInput` (L1118), `#sgPushAuthorName` (L1124), `#sgPushAuthorEmail` (L1127), `#sgPushTokenStatusNote` (L1131), `#sgPushTokenInputWrap` (L1132), `#sgPushTokenInput` (L1134), `#sgPushModalError` (L1138), `#sgPushModalSuccess` (L1139), `#sgPushCancelBtn` (L1142), `#sgPushInspectRemoteBtn` (L1143), `#sgPushSubmitBtn` (L1144)

## HTML Document: [public/index.html](../../../public/index.html)

### Screens (11)

| Element ID | Tag | Default Active | Classes | Line |
|---|---|---|---|---:|
| `#discoverScreen` | `<main>` | Yes | `screen active list-mode` | L50 |
| `#communityScreen` | `<main>` | No | `screen page-screen` | L119 |
| `#guidesScreen` | `<main>` | No | `screen page-screen` | L204 |
| `#smartScreen` | `<main>` | No | `screen page-screen` | L249 |
| `#pagerScreen` | `<main>` | No | `screen page-screen` | L265 |
| `#favoritesScreen` | `<main>` | No | `screen page-screen` | L297 |
| `#bookingsScreen` | `<main>` | No | `screen page-screen` | L307 |
| `#ownerScreen` | `<main>` | No | `screen page-screen owner-page` | L313 |
| `#welcomeScreen` | `<main>` | No | `screen page-screen welcome-screen` | L624 |
| `#vendorIntroScreen` | `<main>` | No | `screen page-screen vendor-intro-screen` | L664 |
| `#profileScreen` | `<main>` | No | `screen page-screen` | L708 |

### Stylesheet Load Order (18)

1. `https://unpkg.com/leaflet@1.9.4/dist/leaflet.css` *(external CDN)* (L7)
2. `/theme.css` (L8)
3. `/neighborhood.css` (L9)
4. `/pager.css` (L10)
5. `/pager-experience.css` (L11)
6. `/smart.css` (L12)
7. `/characters.css` (L13)
8. `/coffee-club.css` (L14)
9. `/local-guides.css` (L15)
10. `/guide-passport.css` (L16)
11. `/layout-polish.css` (L17)
12. `/community.css` (L18)
13. `/street-whispers.css` (L19)
14. `/mobile-scroll-fix.css` (L20)
15. `/color-calm.css` (L21)
16. `/role-experience.css` (L22)
17. `/customer-profile.css` (L23)
18. `/vendor-ops.css` (L24)

### Script Load Order (20)

1. `https://unpkg.com/leaflet@1.9.4/dist/leaflet.js` *(external CDN)* (L884)
2. `/diagnostics-client.js` (L885)
3. `/auth-client.js` (L886)
4. `/exploration-client.js` (L887)
5. `/profile-client.js` (L888)
6. `/role-experience.js` (L889)
7. `/app.js` (L890)
8. `/listing-highlights.js` (L891)
9. `/pager.js` (L892)
10. `/smart.js` (L893)
11. `/characters.js` (L894)
12. `/coffee-club.js` (L895)
13. `/local-guides.js` (L896)
14. `/guide-passport.js` (L897)
15. `/community.js` (L898)
16. `/street-whispers.js` (L899)
17. `/customer-profile.js` (L900)
18. `/greatest-hits.js` (L901)
19. `/greatest-hits-sharing.js` (L902)
20. `/vendor-ops.js` (L903)

### Inline Event Handlers (168)

| Line | Tag / ID | Attribute | Expression | Called Functions |
|---:|---|---|---|---|
| L29 | `<button>` | `onclick` | `showScreen('owner')` | `showScreen` |
| L30 | `<button#locationPillBtn>` | `onclick` | `openAreaPicker()` | `openAreaPicker` |
| L32 | `<button>` | `onclick` | `openLocalGuides()` | `openLocalGuides` |
| L33 | `<button>` | `onclick` | `openPager()` | `openPager` |
| L34 | `<button>` | `onclick` | `showScreen('discover')` | `showScreen` |
| L40 | `<button>` | `onclick` | `showScreen('favorites');this.closest('details').open=false` | `showScreen`, `this.closest` |
| L41 | `<button>` | `onclick` | `showScreen('bookings');this.closest('details').open=false` | `showScreen`, `this.closest` |
| L42 | `<button>` | `onclick` | `this.closest('details').open=false;openCommunity()` | `openCommunity`, `this.closest` |
| L44 | `<button#authSignOutBtn>` | `onclick` | `signOutUser();this.closest('details').open=false` | `signOutUser`, `this.closest` |
| L60 | `<button#mapFallbackListBtn>` | `onclick` | `continueInListFromMapFallback()` | `continueInListFromMapFallback` |
| L61 | `<button#mapFallbackRetryBtn>` | `onclick` | `retryInteractiveMap()` | `retryInteractiveMap` |
| L66 | `<button#mapMode>` | `onclick` | `setMode('map')` | `setMode` |
| L66 | `<button#listMode>` | `onclick` | `setMode('list')` | `setMode` |
| L68 | `<input#searchInput>` | `oninput` | `applyFilters()` | `applyFilters` |
| L68 | `<button#searchLocateBtn>` | `onclick` | `locateMe()` | `locateMe` |
| L72 | `<button#openNow>` | `onclick` | `toggleOpen()` | `toggleOpen` |
| L72 | `<button#distanceFilterBtn>` | `onclick` | `openDistance()` | `openDistance` |
| L72 | `<button#refreshCatalogBtn>` | `onclick` | `refreshDiscoveryCatalog({fresh:true,announce:true})` | `refreshDiscoveryCatalog` |
| L81 | `<button>` | `onclick` | `surpriseMe()` | `surpriseMe` |
| L84 | `<button>` | `onclick` | `openCommunity()` | `openCommunity` |
| L86 | `<button>` | `onclick` | `chooseKind('All')` | `chooseKind` |
| L87 | `<button>` | `onclick` | `chooseKind('Pop-ups')` | `chooseKind` |
| L88 | `<button>` | `onclick` | `chooseKind('Markets')` | `chooseKind` |
| L89 | `<button>` | `onclick` | `chooseKind('Food Trucks')` | `chooseKind` |
| L90 | `<button>` | `onclick` | `chooseKind('Coffee')` | `chooseKind` |
| L91 | `<button>` | `onclick` | `chooseKind('Farm Stands')` | `chooseKind` |
| L101 | `<button#discoverOpenTrailsBtn>` | `onclick` | `openSmart('trail')` | `openSmart` |
| L108 | `<button>` | `onclick` | `chooseKind('Farm Stands')` | `chooseKind` |
| L109 | `<button>` | `onclick` | `chooseKind('All');chooseCuisine('Sweets');setMode('list');document.getElementById('resultsHeading').scrollIntoView({block:'start',behavior:'smooth'})` | `chooseCuisine`, `chooseKind`, `document.getElementById`, `setMode` |
| L110 | `<button>` | `onclick` | `chooseKind('Coffee')` | `chooseKind` |
| L113 | `<button>` | `onclick` | `openSmart('finder')` | `openSmart` |
| L113 | `<button>` | `onclick` | `openSmart('trail')` | `openSmart` |
| L123 | `<button>` | `onclick` | `communityStartPost('review')` | `communityStartPost` |
| L124 | `<button>` | `onclick` | `communityToggleMy()` | `communityToggleMy` |
| L132 | `<button>` | `onclick` | `communityStartPost('review')` | `communityStartPost` |
| L133 | `<button>` | `onclick` | `communityStartPost('tip')` | `communityStartPost` |
| L134 | `<button>` | `onclick` | `communityStartPost('question')` | `communityStartPost` |
| L138 | `<button>` | `onclick` | `communityStartPost('tip','A hidden gem worth finding')` | `communityStartPost` |
| L139 | `<button>` | `onclick` | `communityStartPost('review','My favorite bite here')` | `communityStartPost` |
| L140 | `<button>` | `onclick` | `communityStartPost('tip','A great budget-friendly order')` | `communityStartPost` |
| L141 | `<button>` | `onclick` | `communityStartPost('tip','My local coffee tip')` | `communityStartPost` |
| L142 | `<button>` | `onclick` | `communityStartPost('tip','Weekend market finds')` | `communityStartPost` |
| L143 | `<button>` | `onclick` | `communityStartPost('question','What should I try at this spot?')` | `communityStartPost` |
| L157 | `<button>` | `onclick` | `streetMysteryPick()` | `streetMysteryPick` |
| L158 | `<button>` | `onclick` | `streetNextMission()` | `streetNextMission` |
| L161 | `<button>` | `onclick` | `streetOpenWhisper()` | `streetOpenWhisper` |
| L166 | `<button>` | `onclick` | `communityClosePost()` | `communityClosePost` |
| L168 | `<form#communityPostForm>` | `onsubmit` | `communitySubmitPost(event)` | `communitySubmitPost` |
| L170 | `<select#communityKind>` | `onchange` | `communityKindChange()` | `communityKindChange` |
| L185 | `<button>` | `onclick` | `communitySetFilter('all')` | `communitySetFilter` |
| L186 | `<button>` | `onclick` | `communitySetFilter('review')` | `communitySetFilter` |
| L187 | `<button>` | `onclick` | `communitySetFilter('tip')` | `communitySetFilter` |
| L188 | `<button>` | `onclick` | `communitySetFilter('question')` | `communitySetFilter` |
| L189 | `<button>` | `onclick` | `communitySetFilter('whisper')` | `communitySetFilter` |
| L190 | `<select#communityTownFilter>` | `onchange` | `communityState.town=this.value;communityRender()` | `communityRender` |
| L191 | `<select#communitySort>` | `onchange` | `communityState.sort=this.value;communityRender()` | `communityRender` |
| L192 | `<input#communitySearch>` | `oninput` | `communityState.search=this.value.toLowerCase().trim();communityRender()` | `communityRender`, `this.value.toLowerCase` |
| L197 | `<button>` | `onclick` | `openLocalGuides('passport')` | `openLocalGuides` |
| L198 | `<button>` | `onclick` | `openLocalGuides('stories')` | `openLocalGuides` |
| L199 | `<button>` | `onclick` | `showScreen('discover')` | `showScreen` |
| L211 | `<button#guidesOpenTrailsBtn>` | `onclick` | `openSmart('trail')` | `openSmart` |
| L214 | `<button#guideTabPassport>` | `onclick` | `showGuidesTab('passport')` | `showGuidesTab` |
| L215 | `<button#guideTabStories>` | `onclick` | `showGuidesTab('stories')` | `showGuidesTab` |
| L216 | `<button#guideTabPhotos>` | `onclick` | `showGuidesTab('photos')` | `showGuidesTab` |
| L233 | `<form>` | `onsubmit` | `saveDishPhoto(event)` | `saveDishPhoto` |
| L258 | `<button>` | `onclick` | `openSmart('trail')` | `openSmart` |
| L259 | `<button>` | `onclick` | `openSmart('finder')` | `openSmart` |
| L274 | `<button>` | `onclick` | `startPagerDemo()` | `startPagerDemo` |
| L281 | `<form>` | `onsubmit` | `joinPager(event)` | `joinPager` |
| L300 | `<input#nearbyAlertToggle>` | `onchange` | `saveNotificationSettings()` | `saveNotificationSettings` |
| L301 | `<select#nearbyAlertRadius>` | `onchange` | `saveNotificationSettings()` | `saveNotificationSettings` |
| L317 | `<button>` | `onclick` | `showScreen('discover')` | `showScreen` |
| L320 | `<select#ownerTruckSelect>` | `onchange` | `selectOwnerTruck(this.value)` | `selectOwnerTruck` |
| L342 | `<button#vopsTabBtnToday>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.switchTab('today')` | `window.bitesharkVendorOps.switchTab` |
| L345 | `<button#vopsTabBtnSchedule>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.switchTab('schedule')` | `window.bitesharkVendorOps.switchTab` |
| L348 | `<button#vopsTabBtnCustomers>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.switchTab('customers')` | `window.bitesharkVendorOps.switchTab` |
| L352 | `<button#vopsTabBtnBusiness>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.switchTab('business')` | `window.bitesharkVendorOps.switchTab` |
| L370 | `<button#vopsPrimaryCheckinBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.openCheckinModal()` | `window.bitesharkVendorOps.openCheckinModal` |
| L382 | `<button#vopsEditTodayHoursBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.openHoursModal()` | `window.bitesharkVendorOps.openHoursModal` |
| L390 | `<button#vopsShortcutPager>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.openKitchenQueueShortcut()` | `window.bitesharkVendorOps.openKitchenQueueShortcut` |
| L397 | `<button#vopsShortcutInquiries>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.openInquiriesShortcut()` | `window.bitesharkVendorOps.openInquiriesShortcut` |
| L414 | `<button#vopsOpenFullPreviewBtn>` | `onclick` | `openDetail(ownerTruckId, this)` | `openDetail` |
| L432 | `<button#ownerUpdateLocationBtn>` | `onclick` | `updateOwnerLocation()` | `updateOwnerLocation` |
| L446 | `<input#ownerScheduleDate>` | `onchange` | `syncOwnerScheduleDay()` | `syncOwnerScheduleDay` |
| L449 | `<input#ownerIsOpen>` | `onchange` | `window.bitesharkVendorOps?window.bitesharkVendorOps.onScheduleOpenCheckboxChange():toggleOwnerOpenStatus()` | `toggleOwnerOpenStatus`, `window.bitesharkVendorOps.onScheduleOpenCheckboxChange` |
| L451 | `<button#ownerSaveScheduleBtn>` | `onclick` | `saveOwnerSchedule()` | `saveOwnerSchedule` |
| L462 | `<button#vopsAddSavedSpotToggleBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.toggleSavedSpotForm()` | `window.bitesharkVendorOps.toggleSavedSpotForm` |
| L465 | `<form#vopsSavedSpotForm>` | `onsubmit` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.submitSavedSpot(event)` | `window.bitesharkVendorOps.submitSavedSpot` |
| L480 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.fillSavedSpotGps()` | `window.bitesharkVendorOps.fillSavedSpotGps` |
| L485 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.toggleSavedSpotForm(false)` | `window.bitesharkVendorOps.toggleSavedSpotForm` |
| L497 | `<button#vopsCopyMonWeekdaysBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.copyMondayToWeekdays()` | `window.bitesharkVendorOps.copyMondayToWeekdays` |
| L503 | `<button#vopsSaveWeeklyHoursBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.saveWeeklyHours()` | `window.bitesharkVendorOps.saveWeeklyHours` |
| L516 | `<input#vopsCateringGlobalToggle>` | `onchange` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.toggleGlobalCateringAvailability(this.checked)` | `window.bitesharkVendorOps.toggleGlobalCateringAvailability` |
| L532 | `<button>` | `onclick` | `loadKitchen()` | `loadKitchen` |
| L536 | `<form#pagerCreateForm>` | `onsubmit` | `createPager(event)` | `createPager` |
| L548 | `<button>` | `onclick` | `openPager();startPagerDemo()` | `openPager`, `startPagerDemo` |
| L559 | `<button>` | `onclick` | `setOwnerRequestFilter('pending')` | `setOwnerRequestFilter` |
| L560 | `<button>` | `onclick` | `setOwnerRequestFilter('accepted')` | `setOwnerRequestFilter` |
| L561 | `<button>` | `onclick` | `setOwnerRequestFilter('all')` | `setOwnerRequestFilter` |
| L579 | `<button>` | `onclick` | `shareOwnerLocation()` | `shareOwnerLocation` |
| L580 | `<button>` | `onclick` | `openOwnerMarketingKit()` | `openOwnerMarketingKit` |
| L595 | `<button#ownerEditProfileBtn>` | `onclick` | `openOwnerProfileModal()` | `openOwnerProfileModal` |
| L596 | `<button>` | `onclick` | `openDetail(ownerTruckId, this)` | `openDetail` |
| L597 | `<button>` | `onclick` | `openBooking(ownerTruckId)` | `openBooking` |
| L605 | `<input>` | `onchange` | `previewOwnerPhotos(event)` | `previewOwnerPhotos` |
| L616 | `<button>` | `onclick` | `communityOpenModeration()` | `communityOpenModeration` |
| L713 | `<button>` | `onclick` | `showScreen('discover')` | `showScreen` |
| L714 | `<button>` | `onclick` | `showScreen('favorites')` | `showScreen` |
| L715 | `<button>` | `onclick` | `openBooking()` | `openBooking` |
| L716 | `<button>` | `onclick` | `openLocalGuides('passport')` | `openLocalGuides` |
| L717 | `<button>` | `onclick` | `showScreen('bookings')` | `showScreen` |
| L718 | `<button>` | `onclick` | `surpriseMe()` | `surpriseMe` |
| L722 | `<div#detailModal>` | `onclick` | `if(event.target===this)closeModal()` | `closeModal` |
| L723 | `<div#bookingModal>` | `onclick` | `if(event.target===this)closeBooking()` | `closeBooking` |
| L723 | `<form>` | `onsubmit` | `submitBooking(event)` | `submitBooking` |
| L724 | `<button>` | `onclick` | `closeBooking()` | `closeBooking` |
| L727 | `<select#bookingTruck>` | `onchange` | `onBookingTruckChange()` | `onBookingTruckChange` |
| L728 | `<fieldset>` | `onchange` | `validateBookingChoice()` | `validateBookingChoice` |
| L733 | `<input#eventDate>` | `onchange` | `checkBookingAvailability()` | `checkBookingAvailability` |
| L733 | `<input#guestCount>` | `oninput` | `validateBookingChoice()` | `validateBookingChoice` |
| L738 | `<div#ownerProfileModal>` | `onclick` | `if(event.target===this)closeOwnerProfileModal()` | `closeOwnerProfileModal` |
| L738 | `<form>` | `onsubmit` | `saveOwnerProfile(event)` | `saveOwnerProfile` |
| L739 | `<button>` | `onclick` | `closeOwnerProfileModal()` | `closeOwnerProfileModal` |
| L747 | `<div#distanceModal>` | `onclick` | `if(event.target===this)closeDistanceModal()` | `closeDistanceModal` |
| L747 | `<button>` | `onclick` | `closeDistanceModal()` | `closeDistanceModal` |
| L747 | `<input#distanceRange>` | `oninput` | `setDistance(this.value)` | `setDistance` |
| L747 | `<button>` | `onclick` | `closeDistanceModal();applyFilters()` | `applyFilters`, `closeDistanceModal` |
| L748 | `<div#areaModal>` | `onclick` | `if(event.target===this)closeAreaModal()` | `closeAreaModal` |
| L748 | `<button>` | `onclick` | `closeAreaModal()` | `closeAreaModal` |
| L748 | `<button#areaUseLocationBtn>` | `onclick` | `closeAreaModal();locateMe()` | `closeAreaModal`, `locateMe` |
| L748 | `<button#areaAllSonomaBtn>` | `onclick` | `selectManualArea('')` | `selectManualArea` |
| L748 | `<button>` | `onclick` | `selectManualArea('Santa Rosa')` | `selectManualArea` |
| L748 | `<button>` | `onclick` | `selectManualArea('Petaluma')` | `selectManualArea` |
| L748 | `<button>` | `onclick` | `selectManualArea('Rohnert Park')` | `selectManualArea` |
| L748 | `<button>` | `onclick` | `selectManualArea('Cotati')` | `selectManualArea` |
| L748 | `<button>` | `onclick` | `selectManualArea('Sonoma')` | `selectManualArea` |
| L748 | `<button>` | `onclick` | `selectManualArea('Sebastopol')` | `selectManualArea` |
| L748 | `<button>` | `onclick` | `selectManualArea('Healdsburg')` | `selectManualArea` |
| L749 | `<div#vendorCheckinModal>` | `onclick` | `if(event.target===this&&window.bitesharkVendorOps)window.bitesharkVendorOps.closeCheckinModal()` | `window.bitesharkVendorOps.closeCheckinModal` |
| L750 | `<form#vopsCheckinForm>` | `onsubmit` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.submitCheckin(event)` | `window.bitesharkVendorOps.submitCheckin` |
| L752 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.closeCheckinModal()` | `window.bitesharkVendorOps.closeCheckinModal` |
| L760 | `<button#vopsUseGpsBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.requestCheckinGps()` | `window.bitesharkVendorOps.requestCheckinGps` |
| L764 | `<input#vopsCheckinLocation>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.onManualLocationInput()` | `window.bitesharkVendorOps.onManualLocationInput` |
| L769 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.clearCheckinCoordinates()` | `window.bitesharkVendorOps.clearCheckinCoordinates` |
| L779 | `<button#vopsModeServingNow>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.setCheckinMode('serving_now')` | `window.bitesharkVendorOps.setCheckinMode` |
| L780 | `<button#vopsModeOpeningLater>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.setCheckinMode('opening_later')` | `window.bitesharkVendorOps.setCheckinMode` |
| L783 | `<input#vopsCheckinOpens>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.updateExpirationPreview()` | `window.bitesharkVendorOps.updateExpirationPreview` |
| L784 | `<input#vopsCheckinCloses>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.updateExpirationPreview()` | `window.bitesharkVendorOps.updateExpirationPreview` |
| L787 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyShiftPreset('11:00','15:00')` | `window.bitesharkVendorOps.applyShiftPreset` |
| L788 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyShiftPreset('11:00','20:00')` | `window.bitesharkVendorOps.applyShiftPreset` |
| L789 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyShiftPreset('16:00','21:00')` | `window.bitesharkVendorOps.applyShiftPreset` |
| L797 | `<input#vopsCheckinRemember>` | `onchange` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.onRememberToggle(this.checked)` | `window.bitesharkVendorOps.onRememberToggle` |
| L813 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyQuickNote('Fresh batch ready')` | `window.bitesharkVendorOps.applyQuickNote` |
| L814 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyQuickNote('Open late tonight')` | `window.bitesharkVendorOps.applyQuickNote` |
| L815 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyQuickNote('Parked near main entrance')` | `window.bitesharkVendorOps.applyQuickNote` |
| L819 | `<input#vopsCheckinPlaceSearch>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.filterSpotSuggestions(this.value)` | `window.bitesharkVendorOps.filterSpotSuggestions` |
| L824 | `<select#vopsCheckinExpiryMode>` | `onchange` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.updateExpirationPreview()` | `window.bitesharkVendorOps.updateExpirationPreview` |
| L836 | `<input#vopsCheckinLat>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.onManualCoordsInput()` | `window.bitesharkVendorOps.onManualCoordsInput` |
| L837 | `<input#vopsCheckinLng>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.onManualCoordsInput()` | `window.bitesharkVendorOps.onManualCoordsInput` |
| L850 | `<div#vendorHoursModal>` | `onclick` | `if(event.target===this&&window.bitesharkVendorOps)window.bitesharkVendorOps.closeHoursModal()` | `window.bitesharkVendorOps.closeHoursModal` |
| L851 | `<form>` | `onsubmit` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.submitQuickHours(event)` | `window.bitesharkVendorOps.submitQuickHours` |
| L852 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.closeHoursModal()` | `window.bitesharkVendorOps.closeHoursModal` |
| L861 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.extendQuickClosing(60)` | `window.bitesharkVendorOps.extendQuickClosing` |
| L862 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.extendQuickClosing(-60)` | `window.bitesharkVendorOps.extendQuickClosing` |
| L869 | `<div#vendorEndServiceModal>` | `onclick` | `if(event.target===this&&window.bitesharkVendorOps)window.bitesharkVendorOps.closeEndServiceModal()` | `window.bitesharkVendorOps.closeEndServiceModal` |
| L871 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.closeEndServiceModal()` | `window.bitesharkVendorOps.closeEndServiceModal` |
| L877 | `<button#vopsConfirmEndServiceBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.confirmEndService()` | `window.bitesharkVendorOps.confirmEndService` |
| L878 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.closeEndServiceModal()` | `window.bitesharkVendorOps.closeEndServiceModal` |

### Static `data-*` Attributes (16)

`data-area-town`, `data-community-filter`, `data-cuisine`, `data-doodle`, `data-guide-tab`, `data-kind`, `data-max`, `data-name`, `data-price`, `data-req-filter`, `data-rx-allow-readonly`, `data-screen`, `data-smart-tab`, `data-truck-character`, `data-vi-feature`, `data-vops-tab`

### Static HTML Element IDs (317)

`#app` (L27), `#locationPillBtn` (L30), `#locationLabel` (L30), `#profileMenu` (L35), `#profileAvatar` (L36), `#profileHeading` (L38), `#profileSub` (L39), `#authSignInLink` (L43), `#authSignOutBtn` (L44), `#discoverScreen` (L50), `#map` (L52), `#mapFallback` (L53), `#mapFallbackStatus` (L55), `#mapFallbackTitle` (L57), `#mapFallbackCopy` (L58), `#mapFallbackListBtn` (L60), `#mapFallbackRetryBtn` (L61), `#mapFallbackHint` (L63), `#mapMode` (L66), `#listMode` (L66), `#searchInput` (L68), `#searchLocateBtn` (L68), `#filters` (L69), `#extraFilters` (L72), `#openNow` (L72), `#distanceFilterBtn` (L72), `#distanceText` (L72), `#refreshCatalogBtn` (L72), `#nearbyCount` (L73), `#coarseAreaBanner` (L74), `#openHoursNote` (L75), `#catalogOfflineNote` (L76), `#mapEmpty` (L78), `#truckSheet` (L79), `#neighborhoodHeading` (L81), `#characterHeroSlogan` (L82), `#resultsHeading` (L94), `#flavorGuide` (L95), `#flavorGuideText` (L95), `#discoverSuggestedTrailsBar` (L96), `#discoverOpenTrailsBtn` (L101), `#truckCards` (L103), `#discoverExtras` (L104), `#discoverStoriesStrip` (L112), `#smartInvite` (L113), `#communityScreen` (L119), `#communitySuccess` (L127), `#streetSectionTitle` (L149), `#streetQuiz` (L153), `#streetMysteryResult` (L157), `#streetMissionResult` (L158), `#streetFiles` (L162), `#communityCompose` (L165), `#communityPostForm` (L168), `#communityKind` (L170), `#communityNickname` (L171), `#communityPlace` (L173), `#communityRatingRow` (L174), `#communityRating` (L174), `#communityTitle` (L175), `#communityBody` (L176), `#communitySubmit` (L178), `#communityActionMessage` (L178), `#communityMyPosts` (L181), `#communityCount` (L183), `#communityTownFilter` (L190), `#communitySort` (L191), `#communitySearch` (L192), `#communityFeed` (L194), `#guidesScreen` (L204), `#guidesOpenTrailsBtn` (L211), `#guideTabPassport` (L214), `#guideTabStories` (L215), `#guideTabPhotos` (L216), `#guidePassportSection` (L218), `#guidePassport` (L218), `#guideStories` (L219), `#guideStoryGrid` (L221), `#guidePhotoSection` (L223), `#dishPhotoCountBadge` (L229), `#guidePhotoAuthGate` (L231), `#guidePhotoFormWrap` (L232), `#dishPhotoVendor` (L235), `#dishPhotoCaption` (L236), `#dishPhotoFile` (L238), `#dishPhotoProgress` (L239), `#dishPhotoSave` (L240), `#dishPhotoMessage` (L244), `#dishPhotoGrid` (L245), `#smartScreen` (L249), `#smartBody` (L261), `#smartMessage` (L262), `#pagerScreen` (L265), `#pagerRealEntry` (L278), `#pagerCode` (L281), `#pagerMessage` (L284), `#pagerLiveStatus` (L285), `#pagerDisplay` (L287), `#favoritesScreen` (L297), `#nearbyAlertToggle` (L300), `#nearbyAlertMeta` (L300), `#nearbyAlertRadius` (L301), `#favoritesFeedback` (L303), `#favoriteGrid` (L304), `#bookingsScreen` (L307), `#bookingsFeedback` (L309), `#bookingList` (L310), `#ownerScreen` (L313), `#vopsSingleBusinessBadge` (L319), `#ownerTruckSelect` (L320), `#ownerLogo` (L325), `#vopsIdentityKicker` (L327), `#ownerTitle` (L328), `#ownerSubtitle` (L329), `#ownerStatusPill` (L333), `#ownerModeBanner` (L338), `#ownerFeedback` (L339), `#vendorOpsTabs` (L341), `#vopsTabBtnToday` (L342), `#vopsTabBtnSchedule` (L345), `#vopsTabBtnCustomers` (L348), `#vopsCustomersBadge` (L350), `#vopsTabBtnBusiness` (L352), `#vopsPanelToday` (L358), `#vopsSyncBanner` (L359), `#vopsTodayServiceCard` (L361), `#vopsTodayDateLabel` (L363), `#vopsLiveStateBadge` (L364), `#vopsTodayHeadline` (L366), `#vopsTodayLead` (L367), `#vopsActiveDetails` (L368), `#vopsPrimaryActionArea` (L369), `#vopsPrimaryCheckinBtn` (L370), `#vopsLiveControlsArea` (L372), `#vopsTodayHoursCard` (L376), `#vopsTodayHoursValue` (L380), `#vopsEditTodayHoursBtn` (L382), `#vopsTodayHoursSub` (L384), `#vopsShortcutPager` (L390), `#vopsShortcutPagerMeta` (L394), `#vopsShortcutInquiries` (L397), `#vopsShortcutInquiriesMeta` (L401), `#vopsListingPreviewCard` (L408), `#vopsOpenFullPreviewBtn` (L414), `#vopsCanonicalCardMount` (L417), `#vopsLegacyLocationDisclosure` (L420), `#ownerPinEmoji` (L425), `#ownerLocation` (L426), `#ownerLat` (L428), `#ownerLng` (L429), `#ownerLocationTtl` (L431), `#ownerUpdateLocationBtn` (L432), `#ownerLocationMsg` (L433), `#vopsPanelSchedule` (L439), `#vopsDatedScheduleCard` (L441), `#vopsScheduleSavedChips` (L445), `#ownerScheduleDate` (L446), `#vopsScheduleLocation` (L447), `#ownerScheduleWeekday` (L448), `#ownerOpensAt` (L448), `#ownerClosesAt` (L448), `#ownerIsOpen` (L449), `#vopsScheduleBlockCatering` (L450), `#ownerSaveScheduleBtn` (L451), `#ownerScheduleMsg` (L452), `#ownerScheduleList` (L453), `#vopsSavedLocationsCard` (L456), `#vopsAddSavedSpotToggleBtn` (L462), `#vopsSavedSpotForm` (L465), `#vopsSavedSpotEditId` (L466), `#vopsSavedSpotLabel` (L467), `#vopsSavedSpotAddress` (L468), `#vopsSavedSpotNote` (L469), `#vopsSavedSpotOpens` (L471), `#vopsSavedSpotCloses` (L472), `#vopsSavedSpotLat` (L477), `#vopsSavedSpotLng` (L478), `#vopsSavedSpotMsg` (L482), `#vopsSavedSpotSaveBtn` (L484), `#vopsSavedSpotsList` (L488), `#vopsWeeklyHoursCard` (L491), `#vopsCopyMonWeekdaysBtn` (L497), `#vopsWeeklyHoursRows` (L500), `#vopsWeeklyHoursMsg` (L501), `#vopsSaveWeeklyHoursBtn` (L503), `#vopsCateringAvailabilityCard` (L507), `#vopsCateringStatusLabel` (L513), `#vopsCateringStatusSub` (L514), `#vopsCateringGlobalToggle` (L516), `#vopsCateringMsg` (L518), `#vopsPanelCustomers` (L524), `#vopsPagerOwnerCard` (L526), `#kitchenPanel` (L535), `#pagerCreateForm` (L536), `#vopsPagerVendorField` (L538), `#pagerVendor` (L538), `#pagerTicket` (L539), `#pagerCreateButton` (L541), `#kitchenMessage` (L543), `#kitchenQueue` (L544), `#vopsInquiriesCard` (L552), `#ownerRequestCount` (L556), `#statTotalRequests` (L565), `#statPendingRequests` (L566), `#statAcceptedRequests` (L567), `#vopsStaffInquiryNotice` (L569), `#ownerRequests` (L570), `#vopsCustomersMarketingHost` (L573), `#ownerMarketingCard` (L574), `#ownerMarketingPanel` (L582), `#vopsPanelBusiness` (L589), `#vopsBusinessGrid` (L590), `#vopsBusinessProfileCard` (L591), `#vopsBusinessSummary` (L594), `#ownerEditProfileBtn` (L595), `#ownerEditProfileSub` (L595), `#ownerPhotoGrid` (L604), `#ownerPhotoMsg` (L609), `#ownerModerationCard` (L612), `#communityModeration` (L617), `#welcomeScreen` (L624), `#welcomeHeading` (L628), `#welcomeCustomerBtn` (L631), `#welcomeVendorBtn` (L639), `#welcomeRememberChoice` (L649), `#welcomeJustBrowseBtn` (L656), `#welcomeSignInLink` (L657), `#welcomeFeedbackMsg` (L659), `#vendorIntroScreen` (L664), `#viBackToBrowseBtn` (L667), `#viRememberedBadge` (L668), `#viForgetPrefBtn` (L670), `#vendorIntroHeading` (L675), `#viCapabilitiesList` (L677), `#viOnboardingPausedNotice` (L686), `#viListingPickerWrap` (L687), `#viListingSearch` (L690), `#viListingSelect` (L691), `#viClaimBusinessBtn` (L697), `#viAddBusinessBtn` (L698), `#viManageSignInLink` (L701), `#viJustExploreBtn` (L702), `#profileScreen` (L708), `#customerProfileRoot` (L709), `#detailModal` (L722), `#detailContent` (L722), `#bookingModal` (L723), `#bookingModalTitle` (L724), `#bookingTruckLabel` (L724), `#bookingAuthNotice` (L726), `#bookingTruck` (L727), `#eventType` (L732), `#eventDate` (L733), `#guestCount` (L733), `#eventLocation` (L734), `#eventNote` (L734), `#bookingError` (L735), `#bookingSubmitBtn` (L736), `#ownerProfileModal` (L738), `#ownerProfileModalTitle` (L739), `#ownerProfileName` (L740), `#ownerProfileCuisine` (L741), `#ownerProfileBio` (L742), `#ownerAcceptingBookings` (L743), `#ownerProfileError` (L744), `#ownerProfileSaveBtn` (L745), `#distanceModal` (L747), `#distanceModalTitle` (L747), `#distanceRange` (L747), `#rangeValue` (L747), `#areaModal` (L748), `#areaModalTitle` (L748), `#areaUseLocationBtn` (L748), `#areaAllSonomaBtn` (L748), `#vendorCheckinModal` (L749), `#vopsCheckinForm` (L750), `#vopsCheckinEyebrow` (L753), `#vopsCheckinModalTitle` (L754), `#vopsCheckinSubtitle` (L755), `#vopsQuickSpotPickers` (L759), `#vopsUseGpsBtn` (L760), `#vopsGpsStatusMsg` (L761), `#vopsCheckinLocation` (L764), `#vopsCoordConfirmBar` (L766), `#vopsCheckinMapWrap` (L767), `#vopsCheckinMiniMap` (L768), `#vopsHoursProvenanceNote` (L776), `#vopsModeServingNow` (L779), `#vopsModeOpeningLater` (L780), `#vopsCheckinOpens` (L783), `#vopsCheckinCloses` (L784), `#vopsExpirySummaryText` (L791), `#vopsRememberSection` (L794), `#vopsCheckinRemember` (L797), `#vopsRememberLabelWrap` (L799), `#vopsCheckinSaveLabel` (L801), `#vopsCheckinOptionalDetails` (L806), `#vopsCheckinNote` (L810), `#vopsCheckinPlaceSearch` (L819), `#vopsSpotSearchResults` (L821), `#vopsCheckinExpiryMode` (L824), `#vopsAdvancedCoordsDetails` (L833), `#vopsCheckinLat` (L836), `#vopsCheckinLng` (L837), `#vopsCheckinError` (L844), `#vopsPublishCheckinBtn` (L845), `#vendorHoursModal` (L850), `#vopsHoursModalTitle` (L854), `#vopsQuickOpens` (L857), `#vopsQuickCloses` (L858), `#vopsQuickHoursError` (L864), `#vopsSaveQuickHoursBtn` (L865), `#vendorEndServiceModal` (L869), `#vopsEndModalTitle` (L873), `#vopsEndServiceError` (L875), `#vopsConfirmEndServiceBtn` (L877), `#toast` (L883)

## HTML Document: [public/login.html](../../../public/login.html)

### Stylesheet Load Order (1)

1. `/theme.css` (L14)

### Script Load Order (2)

1. `/diagnostics-client.js` (L448)
2. `/auth-client.js` (L449)

### Static HTML Element IDs (47)

`#loginMain` (L279), `#returnLink` (L280), `#emailStep` (L290), `#stepKicker` (L291), `#stepHeading` (L292), `#tabSignIn` (L295), `#tabSignUp` (L298), `#inviteContextBanner` (L303), `#vendorContextBanner` (L304), `#stagingModeNotice` (L305), `#modeHelperText` (L307), `#emailForm` (L311), `#email` (L313), `#dobFieldset` (L316), `#dobMonth` (L321), `#dobDay` (L339), `#dobYear` (L343), `#dobPurposeNote` (L346), `#sendBtn` (L351), `#passkeyDisclosure` (L354), `#loginHelpDisclosure` (L357), `#codeStep` (L362), `#backBtn` (L363), `#codeStepHeading` (L364), `#codeStepLead` (L365), `#emailLabel` (L365), `#codeStepGuidance` (L366), `#codeForm` (L369), `#code` (L371), `#codeExpiryNote` (L373), `#codeTtlMinutes` (L374), `#verifyBtn` (L376), `#resendBtn` (L377), `#codeStepStatus` (L379), `#ageAssessmentStep` (L382), `#assessEmailLabel` (L386), `#ageAssessmentForm` (L388), `#assessDobMonth` (L394), `#assessDobDay` (L412), `#assessDobYear` (L416), `#assessPurposeNote` (L419), `#assessSubmitBtn` (L423), `#assessSignOutBtn` (L424), `#passkeyOffer` (L428), `#addPasskeyBtn` (L431), `#skipPasskeyBtn` (L432), `#error` (L435)

## HTML Document: [public/policies/accessibility.html](../../../public/policies/accessibility.html)

### Stylesheet Load Order (1)

1. `/policies/policies.css` (L9)

### Static HTML Element IDs (1)

`#policyMain` (L29)

## HTML Document: [public/policies/advertising-sponsored.html](../../../public/policies/advertising-sponsored.html)

### Stylesheet Load Order (1)

1. `/policies/policies.css` (L9)

### Static HTML Element IDs (1)

`#policyMain` (L29)

## HTML Document: [public/policies/community-moderation.html](../../../public/policies/community-moderation.html)

### Stylesheet Load Order (1)

1. `/policies/policies.css` (L9)

### Static HTML Element IDs (1)

`#policyMain` (L29)

## HTML Document: [public/policies/cookies-storage.html](../../../public/policies/cookies-storage.html)

### Stylesheet Load Order (1)

1. `/policies/policies.css` (L9)

### Static HTML Element IDs (1)

`#policyMain` (L29)

## HTML Document: [public/policies/index.html](../../../public/policies/index.html)

### Stylesheet Load Order (1)

1. `/policies/policies.css` (L9)

### Static HTML Element IDs (1)

`#policyMain` (L29)

## HTML Document: [public/policies/privacy.html](../../../public/policies/privacy.html)

### Stylesheet Load Order (1)

1. `/policies/policies.css` (L9)

### Static HTML Element IDs (1)

`#policyMain` (L29)

## HTML Document: [public/policies/terms.html](../../../public/policies/terms.html)

### Stylesheet Load Order (1)

1. `/policies/policies.css` (L9)

### Static HTML Element IDs (1)

`#policyMain` (L29)

## HTML Document: [public/policies/vendor-terms.html](../../../public/policies/vendor-terms.html)

### Stylesheet Load Order (1)

1. `/policies/policies.css` (L9)

### Static HTML Element IDs (1)

`#policyMain` (L29)

## Browser Storage, IndexedDB & Cookie Accesses (19)

| Storage Mechanism | Key / Database | Operations | Code Locations |
|---|---|---|---|
| `IndexedDB` | `truckly-dish-notebook-v1` | `open` | `public/exploration-client.js:L721`, `public/exploration-client.js:L786`, `public/exploration-client.js:L833` |
| `cookie` | `:expr=; Path=/; Max-Age=0; Expir` | `write` | `public/role-experience.js:L40` |
| `cookie` | `<dynamic>` | `write` | `public/role-experience.js:L83` |
| `cookie` | `truckly_debug_role` | `write` | `scripts/dev-workbench/debug-admin.js:L123` |
| `localStorage` | `<constant_or_var>` | `getItem, removeItem, setItem` | `public/app.js:L108`, `public/app.js:L128`, `scripts/dev-workbench/debug-admin.js:L13`, `scripts/dev-workbench/debug-admin.js:L21` |
| `localStorage` | `truckly_bookings` | `removeItem` | `public/app.js:L1779`, `public/app.js:L1847`, `public/auth-client.js:L24` |
| `localStorage` | `truckly_catalog` | `removeItem` | `public/app.js:L423` |
| `localStorage` | `truckly_catalog_v2` | `safeJSON, setItem` | `public/app.js:L424`, `public/app.js:L992` |
| `localStorage` | `truckly_favs` | `removeItem, safeJSON, safeStorageSet` | `public/app.js:L1690`, `public/app.js:L1696`, `public/app.js:L1776`, `public/app.js:L1848` |
| `localStorage` | `truckly_favs_scope` | `getItem, removeItem, safeStorageSet` | `public/app.js:L1667`, `public/app.js:L1691`, `public/app.js:L1697`, `public/app.js:L1774` |
| `localStorage` | `truckly_guide_passport_v1` | `getItem, removeItem, setItem` | `public/exploration-client.js:L644`, `public/exploration-client.js:L695`, `public/exploration-client.js:L697` |
| `localStorage` | `truckly_notify` | `removeItem, safeJSON, safeStorageSet, setItem` | `public/app.js:L1850`, `public/app.js:L2117`, `public/app.js:L2139`, `public/app.js:L2173` |
| `localStorage` | `truckly_owner_profile` | `removeItem, safeJSON, safeStorageSet` | `public/app.js:L1852`, `public/app.js:L2964`, `public/app.js:L3789`, `public/auth-client.js:L29` |
| `localStorage` | `truckly_owner_schedule` | `removeItem, safeJSON, safeStorageSet` | `public/app.js:L1853`, `public/app.js:L2972`, `public/app.js:L3682`, `public/auth-client.js:L30` |
| `localStorage` | `truckly_owner_truck_id` | `getItem, removeItem, setItem` | `public/app.js:L1851`, `public/app.js:L2957`, `public/app.js:L3160`, `public/auth-client.js:L28` |
| `localStorage` | `truckly_pager_subs_v1` | `getItem, setItem` | `public/pager.js:L21`, `public/pager.js:L42` |
| `sessionStorage` | `biteshark_admin_viewpoint_v1` | `getItem, removeItem, setItem` | `public/admin.js:L319`, `public/admin.js:L320`, `public/auth-client.js:L23`, `public/role-experience.js:L1207` |
| `sessionStorage` | `biteshark_pending_invite_v1` | `getItem, removeItem, setItem` | `public/admin.js:L5123`, `public/role-experience.js:L100`, `public/role-experience.js:L92`, `public/role-experience.js:L96` |
| `sessionStorage` | `bs_support_draft_v1` | `getItem, removeItem, setItem` | `public/admin.js:L5122`, `public/auth-client.js:L22`, `public/role-experience.js:L106`, `public/role-experience.js:L109` |

## CSS Stylesheets, Custom Properties & Responsive Breakpoints (22)

| Stylesheet | Custom Properties Defined | Media Queries | `!important` Declarations |
|---|---:|---:|---:|
| [public/admin-style-guide.css](../../../public/admin-style-guide.css) | 0 | 2 | 2 |
| [public/admin.css](../../../public/admin.css) | 18 | 5 | 13 |
| [public/characters.css](../../../public/characters.css) | 0 | 3 | 1 |
| [public/coffee-club.css](../../../public/coffee-club.css) | 0 | 2 | 0 |
| [public/color-calm.css](../../../public/color-calm.css) | 18 | 4 | 4 |
| [public/community.css](../../../public/community.css) | 0 | 3 | 1 |
| [public/customer-profile.css](../../../public/customer-profile.css) | 0 | 2 | 2 |
| [public/guide-passport.css](../../../public/guide-passport.css) | 2 | 4 | 2 |
| [public/layout-polish.css](../../../public/layout-polish.css) | 5 | 3 | 0 |
| [public/local-guides.css](../../../public/local-guides.css) | 4 | 4 | 2 |
| [public/mobile-scroll-fix.css](../../../public/mobile-scroll-fix.css) | 2 | 5 | 17 |
| [public/neighborhood.css](../../../public/neighborhood.css) | 18 | 3 | 0 |
| [public/pager-experience.css](../../../public/pager-experience.css) | 0 | 2 | 1 |
| [public/pager.css](../../../public/pager.css) | 0 | 3 | 1 |
| [public/policies/policies.css](../../../public/policies/policies.css) | 14 | 1 | 0 |
| [public/role-experience.css](../../../public/role-experience.css) | 0 | 3 | 6 |
| [public/shared-collection-page.css](../../../public/shared-collection-page.css) | 9 | 0 | 0 |
| [public/smart.css](../../../public/smart.css) | 0 | 1 | 3 |
| [public/street-whispers.css](../../../public/street-whispers.css) | 0 | 3 | 2 |
| [public/theme.css](../../../public/theme.css) | 26 | 4 | 11 |
| [public/vendor-ops.css](../../../public/vendor-ops.css) | 1 | 5 | 51 |
| [scripts/dev-workbench/debug-admin.css](../../../scripts/dev-workbench/debug-admin.css) | 0 | 1 | 1 |
