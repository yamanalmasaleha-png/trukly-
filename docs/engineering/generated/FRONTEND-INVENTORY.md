# Code Registry — Frontend Screens, DOM, Storage & CSS Inventory

> [!NOTE]
> **Machine-Generated Reference Inventory** — Do not hand-edit. Regenerate via `npm run registry:docs` (`node tools/code-registry/cli.mjs generate-docs`).
> - **Repository**: `https://github.com/yamanalmasaleha-png/trukly-`
> - **Provenance Mode**: `committed_source_digest` *(branch/detached-HEAD invariant; commit-bound runs use `npm run registry:scan -- --include-timestamp`)*
> - **Generator**: `biteshark-code-registry@2.0.0` (`biteshark.code-registry.v2`)
> - **Source Analysis Digest**: `bbd275eda279dd0217d5763f72c4785b1c9df7f43cb422513b4981812573220c`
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
| `#discoverScreen` | `<main>` | Yes | `screen active list-mode` | L51 |
| `#communityScreen` | `<main>` | No | `screen page-screen` | L121 |
| `#guidesScreen` | `<main>` | No | `screen page-screen` | L206 |
| `#smartScreen` | `<main>` | No | `screen page-screen` | L251 |
| `#pagerScreen` | `<main>` | No | `screen page-screen` | L267 |
| `#favoritesScreen` | `<main>` | No | `screen page-screen` | L299 |
| `#bookingsScreen` | `<main>` | No | `screen page-screen` | L309 |
| `#ownerScreen` | `<main>` | No | `screen page-screen owner-page` | L315 |
| `#welcomeScreen` | `<main>` | No | `screen page-screen welcome-screen` | L626 |
| `#vendorIntroScreen` | `<main>` | No | `screen page-screen vendor-intro-screen` | L666 |
| `#profileScreen` | `<main>` | No | `screen page-screen` | L710 |

### Stylesheet Load Order (19)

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
19. `/map-cards.css` (L25)

### Script Load Order (21)

1. `https://unpkg.com/leaflet@1.9.4/dist/leaflet.js` *(external CDN)* (L886)
2. `/diagnostics-client.js` (L887)
3. `/auth-client.js` (L888)
4. `/exploration-client.js` (L889)
5. `/profile-client.js` (L890)
6. `/role-experience.js` (L891)
7. `/map-cards.js` (L892)
8. `/app.js` (L893)
9. `/listing-highlights.js` (L894)
10. `/pager.js` (L895)
11. `/smart.js` (L896)
12. `/characters.js` (L897)
13. `/coffee-club.js` (L898)
14. `/local-guides.js` (L899)
15. `/guide-passport.js` (L900)
16. `/community.js` (L901)
17. `/street-whispers.js` (L902)
18. `/customer-profile.js` (L903)
19. `/greatest-hits.js` (L904)
20. `/greatest-hits-sharing.js` (L905)
21. `/vendor-ops.js` (L906)

### Inline Event Handlers (168)

| Line | Tag / ID | Attribute | Expression | Called Functions |
|---:|---|---|---|---|
| L30 | `<button>` | `onclick` | `showScreen('owner')` | `showScreen` |
| L31 | `<button#locationPillBtn>` | `onclick` | `openAreaPicker()` | `openAreaPicker` |
| L33 | `<button>` | `onclick` | `openLocalGuides()` | `openLocalGuides` |
| L34 | `<button>` | `onclick` | `openPager()` | `openPager` |
| L35 | `<button>` | `onclick` | `showScreen('discover')` | `showScreen` |
| L41 | `<button>` | `onclick` | `showScreen('favorites');this.closest('details').open=false` | `showScreen`, `this.closest` |
| L42 | `<button>` | `onclick` | `showScreen('bookings');this.closest('details').open=false` | `showScreen`, `this.closest` |
| L43 | `<button>` | `onclick` | `this.closest('details').open=false;openCommunity()` | `openCommunity`, `this.closest` |
| L45 | `<button#authSignOutBtn>` | `onclick` | `signOutUser();this.closest('details').open=false` | `signOutUser`, `this.closest` |
| L61 | `<button#mapFallbackListBtn>` | `onclick` | `continueInListFromMapFallback()` | `continueInListFromMapFallback` |
| L62 | `<button#mapFallbackRetryBtn>` | `onclick` | `retryInteractiveMap()` | `retryInteractiveMap` |
| L67 | `<button#mapMode>` | `onclick` | `setMode('map')` | `setMode` |
| L67 | `<button#listMode>` | `onclick` | `setMode('list')` | `setMode` |
| L69 | `<input#searchInput>` | `oninput` | `applyFilters()` | `applyFilters` |
| L69 | `<button#searchLocateBtn>` | `onclick` | `locateMe()` | `locateMe` |
| L73 | `<button#openNow>` | `onclick` | `toggleOpen()` | `toggleOpen` |
| L73 | `<button#distanceFilterBtn>` | `onclick` | `openDistance()` | `openDistance` |
| L73 | `<button#refreshCatalogBtn>` | `onclick` | `refreshDiscoveryCatalog({fresh:true,announce:true})` | `refreshDiscoveryCatalog` |
| L83 | `<button>` | `onclick` | `surpriseMe()` | `surpriseMe` |
| L86 | `<button>` | `onclick` | `openCommunity()` | `openCommunity` |
| L88 | `<button>` | `onclick` | `chooseKind('All')` | `chooseKind` |
| L89 | `<button>` | `onclick` | `chooseKind('Pop-ups')` | `chooseKind` |
| L90 | `<button>` | `onclick` | `chooseKind('Markets')` | `chooseKind` |
| L91 | `<button>` | `onclick` | `chooseKind('Food Trucks')` | `chooseKind` |
| L92 | `<button>` | `onclick` | `chooseKind('Coffee')` | `chooseKind` |
| L93 | `<button>` | `onclick` | `chooseKind('Farm Stands')` | `chooseKind` |
| L103 | `<button#discoverOpenTrailsBtn>` | `onclick` | `openSmart('trail')` | `openSmart` |
| L110 | `<button>` | `onclick` | `chooseKind('Farm Stands')` | `chooseKind` |
| L111 | `<button>` | `onclick` | `chooseKind('All');chooseCuisine('Sweets');setMode('list');document.getElementById('resultsHeading').scrollIntoView({block:'start',behavior:'smooth'})` | `chooseCuisine`, `chooseKind`, `document.getElementById`, `setMode` |
| L112 | `<button>` | `onclick` | `chooseKind('Coffee')` | `chooseKind` |
| L115 | `<button>` | `onclick` | `openSmart('finder')` | `openSmart` |
| L115 | `<button>` | `onclick` | `openSmart('trail')` | `openSmart` |
| L125 | `<button>` | `onclick` | `communityStartPost('review')` | `communityStartPost` |
| L126 | `<button>` | `onclick` | `communityToggleMy()` | `communityToggleMy` |
| L134 | `<button>` | `onclick` | `communityStartPost('review')` | `communityStartPost` |
| L135 | `<button>` | `onclick` | `communityStartPost('tip')` | `communityStartPost` |
| L136 | `<button>` | `onclick` | `communityStartPost('question')` | `communityStartPost` |
| L140 | `<button>` | `onclick` | `communityStartPost('tip','A hidden gem worth finding')` | `communityStartPost` |
| L141 | `<button>` | `onclick` | `communityStartPost('review','My favorite bite here')` | `communityStartPost` |
| L142 | `<button>` | `onclick` | `communityStartPost('tip','A great budget-friendly order')` | `communityStartPost` |
| L143 | `<button>` | `onclick` | `communityStartPost('tip','My local coffee tip')` | `communityStartPost` |
| L144 | `<button>` | `onclick` | `communityStartPost('tip','Weekend market finds')` | `communityStartPost` |
| L145 | `<button>` | `onclick` | `communityStartPost('question','What should I try at this spot?')` | `communityStartPost` |
| L159 | `<button>` | `onclick` | `streetMysteryPick()` | `streetMysteryPick` |
| L160 | `<button>` | `onclick` | `streetNextMission()` | `streetNextMission` |
| L163 | `<button>` | `onclick` | `streetOpenWhisper()` | `streetOpenWhisper` |
| L168 | `<button>` | `onclick` | `communityClosePost()` | `communityClosePost` |
| L170 | `<form#communityPostForm>` | `onsubmit` | `communitySubmitPost(event)` | `communitySubmitPost` |
| L172 | `<select#communityKind>` | `onchange` | `communityKindChange()` | `communityKindChange` |
| L187 | `<button>` | `onclick` | `communitySetFilter('all')` | `communitySetFilter` |
| L188 | `<button>` | `onclick` | `communitySetFilter('review')` | `communitySetFilter` |
| L189 | `<button>` | `onclick` | `communitySetFilter('tip')` | `communitySetFilter` |
| L190 | `<button>` | `onclick` | `communitySetFilter('question')` | `communitySetFilter` |
| L191 | `<button>` | `onclick` | `communitySetFilter('whisper')` | `communitySetFilter` |
| L192 | `<select#communityTownFilter>` | `onchange` | `communityState.town=this.value;communityRender()` | `communityRender` |
| L193 | `<select#communitySort>` | `onchange` | `communityState.sort=this.value;communityRender()` | `communityRender` |
| L194 | `<input#communitySearch>` | `oninput` | `communityState.search=this.value.toLowerCase().trim();communityRender()` | `communityRender`, `this.value.toLowerCase` |
| L199 | `<button>` | `onclick` | `openLocalGuides('passport')` | `openLocalGuides` |
| L200 | `<button>` | `onclick` | `openLocalGuides('stories')` | `openLocalGuides` |
| L201 | `<button>` | `onclick` | `showScreen('discover')` | `showScreen` |
| L213 | `<button#guidesOpenTrailsBtn>` | `onclick` | `openSmart('trail')` | `openSmart` |
| L216 | `<button#guideTabPassport>` | `onclick` | `showGuidesTab('passport')` | `showGuidesTab` |
| L217 | `<button#guideTabStories>` | `onclick` | `showGuidesTab('stories')` | `showGuidesTab` |
| L218 | `<button#guideTabPhotos>` | `onclick` | `showGuidesTab('photos')` | `showGuidesTab` |
| L235 | `<form>` | `onsubmit` | `saveDishPhoto(event)` | `saveDishPhoto` |
| L260 | `<button>` | `onclick` | `openSmart('trail')` | `openSmart` |
| L261 | `<button>` | `onclick` | `openSmart('finder')` | `openSmart` |
| L276 | `<button>` | `onclick` | `startPagerDemo()` | `startPagerDemo` |
| L283 | `<form>` | `onsubmit` | `joinPager(event)` | `joinPager` |
| L302 | `<input#nearbyAlertToggle>` | `onchange` | `saveNotificationSettings()` | `saveNotificationSettings` |
| L303 | `<select#nearbyAlertRadius>` | `onchange` | `saveNotificationSettings()` | `saveNotificationSettings` |
| L319 | `<button>` | `onclick` | `showScreen('discover')` | `showScreen` |
| L322 | `<select#ownerTruckSelect>` | `onchange` | `selectOwnerTruck(this.value)` | `selectOwnerTruck` |
| L344 | `<button#vopsTabBtnToday>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.switchTab('today')` | `window.bitesharkVendorOps.switchTab` |
| L347 | `<button#vopsTabBtnSchedule>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.switchTab('schedule')` | `window.bitesharkVendorOps.switchTab` |
| L350 | `<button#vopsTabBtnCustomers>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.switchTab('customers')` | `window.bitesharkVendorOps.switchTab` |
| L354 | `<button#vopsTabBtnBusiness>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.switchTab('business')` | `window.bitesharkVendorOps.switchTab` |
| L372 | `<button#vopsPrimaryCheckinBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.openCheckinModal()` | `window.bitesharkVendorOps.openCheckinModal` |
| L384 | `<button#vopsEditTodayHoursBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.openHoursModal()` | `window.bitesharkVendorOps.openHoursModal` |
| L392 | `<button#vopsShortcutPager>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.openKitchenQueueShortcut()` | `window.bitesharkVendorOps.openKitchenQueueShortcut` |
| L399 | `<button#vopsShortcutInquiries>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.openInquiriesShortcut()` | `window.bitesharkVendorOps.openInquiriesShortcut` |
| L416 | `<button#vopsOpenFullPreviewBtn>` | `onclick` | `openDetail(ownerTruckId, this)` | `openDetail` |
| L434 | `<button#ownerUpdateLocationBtn>` | `onclick` | `updateOwnerLocation()` | `updateOwnerLocation` |
| L448 | `<input#ownerScheduleDate>` | `onchange` | `syncOwnerScheduleDay()` | `syncOwnerScheduleDay` |
| L451 | `<input#ownerIsOpen>` | `onchange` | `window.bitesharkVendorOps?window.bitesharkVendorOps.onScheduleOpenCheckboxChange():toggleOwnerOpenStatus()` | `toggleOwnerOpenStatus`, `window.bitesharkVendorOps.onScheduleOpenCheckboxChange` |
| L453 | `<button#ownerSaveScheduleBtn>` | `onclick` | `saveOwnerSchedule()` | `saveOwnerSchedule` |
| L464 | `<button#vopsAddSavedSpotToggleBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.toggleSavedSpotForm()` | `window.bitesharkVendorOps.toggleSavedSpotForm` |
| L467 | `<form#vopsSavedSpotForm>` | `onsubmit` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.submitSavedSpot(event)` | `window.bitesharkVendorOps.submitSavedSpot` |
| L482 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.fillSavedSpotGps()` | `window.bitesharkVendorOps.fillSavedSpotGps` |
| L487 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.toggleSavedSpotForm(false)` | `window.bitesharkVendorOps.toggleSavedSpotForm` |
| L499 | `<button#vopsCopyMonWeekdaysBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.copyMondayToWeekdays()` | `window.bitesharkVendorOps.copyMondayToWeekdays` |
| L505 | `<button#vopsSaveWeeklyHoursBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.saveWeeklyHours()` | `window.bitesharkVendorOps.saveWeeklyHours` |
| L518 | `<input#vopsCateringGlobalToggle>` | `onchange` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.toggleGlobalCateringAvailability(this.checked)` | `window.bitesharkVendorOps.toggleGlobalCateringAvailability` |
| L534 | `<button>` | `onclick` | `loadKitchen()` | `loadKitchen` |
| L538 | `<form#pagerCreateForm>` | `onsubmit` | `createPager(event)` | `createPager` |
| L550 | `<button>` | `onclick` | `openPager();startPagerDemo()` | `openPager`, `startPagerDemo` |
| L561 | `<button>` | `onclick` | `setOwnerRequestFilter('pending')` | `setOwnerRequestFilter` |
| L562 | `<button>` | `onclick` | `setOwnerRequestFilter('accepted')` | `setOwnerRequestFilter` |
| L563 | `<button>` | `onclick` | `setOwnerRequestFilter('all')` | `setOwnerRequestFilter` |
| L581 | `<button>` | `onclick` | `shareOwnerLocation()` | `shareOwnerLocation` |
| L582 | `<button>` | `onclick` | `openOwnerMarketingKit()` | `openOwnerMarketingKit` |
| L597 | `<button#ownerEditProfileBtn>` | `onclick` | `openOwnerProfileModal()` | `openOwnerProfileModal` |
| L598 | `<button>` | `onclick` | `openDetail(ownerTruckId, this)` | `openDetail` |
| L599 | `<button>` | `onclick` | `openBooking(ownerTruckId)` | `openBooking` |
| L607 | `<input>` | `onchange` | `previewOwnerPhotos(event)` | `previewOwnerPhotos` |
| L618 | `<button>` | `onclick` | `communityOpenModeration()` | `communityOpenModeration` |
| L715 | `<button>` | `onclick` | `showScreen('discover')` | `showScreen` |
| L716 | `<button>` | `onclick` | `showScreen('favorites')` | `showScreen` |
| L717 | `<button>` | `onclick` | `openBooking()` | `openBooking` |
| L718 | `<button>` | `onclick` | `openLocalGuides('passport')` | `openLocalGuides` |
| L719 | `<button>` | `onclick` | `showScreen('bookings')` | `showScreen` |
| L720 | `<button>` | `onclick` | `surpriseMe()` | `surpriseMe` |
| L724 | `<div#detailModal>` | `onclick` | `if(event.target===this)closeModal()` | `closeModal` |
| L725 | `<div#bookingModal>` | `onclick` | `if(event.target===this)closeBooking()` | `closeBooking` |
| L725 | `<form>` | `onsubmit` | `submitBooking(event)` | `submitBooking` |
| L726 | `<button>` | `onclick` | `closeBooking()` | `closeBooking` |
| L729 | `<select#bookingTruck>` | `onchange` | `onBookingTruckChange()` | `onBookingTruckChange` |
| L730 | `<fieldset>` | `onchange` | `validateBookingChoice()` | `validateBookingChoice` |
| L735 | `<input#eventDate>` | `onchange` | `checkBookingAvailability()` | `checkBookingAvailability` |
| L735 | `<input#guestCount>` | `oninput` | `validateBookingChoice()` | `validateBookingChoice` |
| L740 | `<div#ownerProfileModal>` | `onclick` | `if(event.target===this)closeOwnerProfileModal()` | `closeOwnerProfileModal` |
| L740 | `<form>` | `onsubmit` | `saveOwnerProfile(event)` | `saveOwnerProfile` |
| L741 | `<button>` | `onclick` | `closeOwnerProfileModal()` | `closeOwnerProfileModal` |
| L749 | `<div#distanceModal>` | `onclick` | `if(event.target===this)closeDistanceModal()` | `closeDistanceModal` |
| L749 | `<button>` | `onclick` | `closeDistanceModal()` | `closeDistanceModal` |
| L749 | `<input#distanceRange>` | `oninput` | `setDistance(this.value)` | `setDistance` |
| L749 | `<button>` | `onclick` | `closeDistanceModal();applyFilters()` | `applyFilters`, `closeDistanceModal` |
| L750 | `<div#areaModal>` | `onclick` | `if(event.target===this)closeAreaModal()` | `closeAreaModal` |
| L750 | `<button>` | `onclick` | `closeAreaModal()` | `closeAreaModal` |
| L750 | `<button#areaUseLocationBtn>` | `onclick` | `closeAreaModal();locateMe()` | `closeAreaModal`, `locateMe` |
| L750 | `<button#areaAllSonomaBtn>` | `onclick` | `selectManualArea('')` | `selectManualArea` |
| L750 | `<button>` | `onclick` | `selectManualArea('Santa Rosa')` | `selectManualArea` |
| L750 | `<button>` | `onclick` | `selectManualArea('Petaluma')` | `selectManualArea` |
| L750 | `<button>` | `onclick` | `selectManualArea('Rohnert Park')` | `selectManualArea` |
| L750 | `<button>` | `onclick` | `selectManualArea('Cotati')` | `selectManualArea` |
| L750 | `<button>` | `onclick` | `selectManualArea('Sonoma')` | `selectManualArea` |
| L750 | `<button>` | `onclick` | `selectManualArea('Sebastopol')` | `selectManualArea` |
| L750 | `<button>` | `onclick` | `selectManualArea('Healdsburg')` | `selectManualArea` |
| L751 | `<div#vendorCheckinModal>` | `onclick` | `if(event.target===this&&window.bitesharkVendorOps)window.bitesharkVendorOps.closeCheckinModal()` | `window.bitesharkVendorOps.closeCheckinModal` |
| L752 | `<form#vopsCheckinForm>` | `onsubmit` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.submitCheckin(event)` | `window.bitesharkVendorOps.submitCheckin` |
| L754 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.closeCheckinModal()` | `window.bitesharkVendorOps.closeCheckinModal` |
| L762 | `<button#vopsUseGpsBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.requestCheckinGps()` | `window.bitesharkVendorOps.requestCheckinGps` |
| L766 | `<input#vopsCheckinLocation>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.onManualLocationInput()` | `window.bitesharkVendorOps.onManualLocationInput` |
| L771 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.clearCheckinCoordinates()` | `window.bitesharkVendorOps.clearCheckinCoordinates` |
| L781 | `<button#vopsModeServingNow>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.setCheckinMode('serving_now')` | `window.bitesharkVendorOps.setCheckinMode` |
| L782 | `<button#vopsModeOpeningLater>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.setCheckinMode('opening_later')` | `window.bitesharkVendorOps.setCheckinMode` |
| L785 | `<input#vopsCheckinOpens>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.updateExpirationPreview()` | `window.bitesharkVendorOps.updateExpirationPreview` |
| L786 | `<input#vopsCheckinCloses>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.updateExpirationPreview()` | `window.bitesharkVendorOps.updateExpirationPreview` |
| L789 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyShiftPreset('11:00','15:00')` | `window.bitesharkVendorOps.applyShiftPreset` |
| L790 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyShiftPreset('11:00','20:00')` | `window.bitesharkVendorOps.applyShiftPreset` |
| L791 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyShiftPreset('16:00','21:00')` | `window.bitesharkVendorOps.applyShiftPreset` |
| L799 | `<input#vopsCheckinRemember>` | `onchange` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.onRememberToggle(this.checked)` | `window.bitesharkVendorOps.onRememberToggle` |
| L815 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyQuickNote('Fresh batch ready')` | `window.bitesharkVendorOps.applyQuickNote` |
| L816 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyQuickNote('Open late tonight')` | `window.bitesharkVendorOps.applyQuickNote` |
| L817 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.applyQuickNote('Parked near main entrance')` | `window.bitesharkVendorOps.applyQuickNote` |
| L821 | `<input#vopsCheckinPlaceSearch>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.filterSpotSuggestions(this.value)` | `window.bitesharkVendorOps.filterSpotSuggestions` |
| L826 | `<select#vopsCheckinExpiryMode>` | `onchange` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.updateExpirationPreview()` | `window.bitesharkVendorOps.updateExpirationPreview` |
| L838 | `<input#vopsCheckinLat>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.onManualCoordsInput()` | `window.bitesharkVendorOps.onManualCoordsInput` |
| L839 | `<input#vopsCheckinLng>` | `oninput` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.onManualCoordsInput()` | `window.bitesharkVendorOps.onManualCoordsInput` |
| L852 | `<div#vendorHoursModal>` | `onclick` | `if(event.target===this&&window.bitesharkVendorOps)window.bitesharkVendorOps.closeHoursModal()` | `window.bitesharkVendorOps.closeHoursModal` |
| L853 | `<form>` | `onsubmit` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.submitQuickHours(event)` | `window.bitesharkVendorOps.submitQuickHours` |
| L854 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.closeHoursModal()` | `window.bitesharkVendorOps.closeHoursModal` |
| L863 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.extendQuickClosing(60)` | `window.bitesharkVendorOps.extendQuickClosing` |
| L864 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.extendQuickClosing(-60)` | `window.bitesharkVendorOps.extendQuickClosing` |
| L871 | `<div#vendorEndServiceModal>` | `onclick` | `if(event.target===this&&window.bitesharkVendorOps)window.bitesharkVendorOps.closeEndServiceModal()` | `window.bitesharkVendorOps.closeEndServiceModal` |
| L873 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.closeEndServiceModal()` | `window.bitesharkVendorOps.closeEndServiceModal` |
| L879 | `<button#vopsConfirmEndServiceBtn>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.confirmEndService()` | `window.bitesharkVendorOps.confirmEndService` |
| L880 | `<button>` | `onclick` | `window.bitesharkVendorOps&&window.bitesharkVendorOps.closeEndServiceModal()` | `window.bitesharkVendorOps.closeEndServiceModal` |

### Static `data-*` Attributes (16)

`data-area-town`, `data-community-filter`, `data-cuisine`, `data-doodle`, `data-guide-tab`, `data-kind`, `data-max`, `data-name`, `data-price`, `data-req-filter`, `data-rx-allow-readonly`, `data-screen`, `data-smart-tab`, `data-truck-character`, `data-vi-feature`, `data-vops-tab`

### Static HTML Element IDs (317)

`#app` (L28), `#locationPillBtn` (L31), `#locationLabel` (L31), `#profileMenu` (L36), `#profileAvatar` (L37), `#profileHeading` (L39), `#profileSub` (L40), `#authSignInLink` (L44), `#authSignOutBtn` (L45), `#discoverScreen` (L51), `#map` (L53), `#mapFallback` (L54), `#mapFallbackStatus` (L56), `#mapFallbackTitle` (L58), `#mapFallbackCopy` (L59), `#mapFallbackListBtn` (L61), `#mapFallbackRetryBtn` (L62), `#mapFallbackHint` (L64), `#mapMode` (L67), `#listMode` (L67), `#searchInput` (L69), `#searchLocateBtn` (L69), `#filters` (L70), `#extraFilters` (L73), `#openNow` (L73), `#distanceFilterBtn` (L73), `#distanceText` (L73), `#refreshCatalogBtn` (L73), `#nearbyCount` (L74), `#coarseAreaBanner` (L76), `#openHoursNote` (L77), `#catalogOfflineNote` (L78), `#mapEmpty` (L80), `#truckSheet` (L81), `#neighborhoodHeading` (L83), `#characterHeroSlogan` (L84), `#resultsHeading` (L96), `#flavorGuide` (L97), `#flavorGuideText` (L97), `#discoverSuggestedTrailsBar` (L98), `#discoverOpenTrailsBtn` (L103), `#truckCards` (L105), `#discoverExtras` (L106), `#discoverStoriesStrip` (L114), `#smartInvite` (L115), `#communityScreen` (L121), `#communitySuccess` (L129), `#streetSectionTitle` (L151), `#streetQuiz` (L155), `#streetMysteryResult` (L159), `#streetMissionResult` (L160), `#streetFiles` (L164), `#communityCompose` (L167), `#communityPostForm` (L170), `#communityKind` (L172), `#communityNickname` (L173), `#communityPlace` (L175), `#communityRatingRow` (L176), `#communityRating` (L176), `#communityTitle` (L177), `#communityBody` (L178), `#communitySubmit` (L180), `#communityActionMessage` (L180), `#communityMyPosts` (L183), `#communityCount` (L185), `#communityTownFilter` (L192), `#communitySort` (L193), `#communitySearch` (L194), `#communityFeed` (L196), `#guidesScreen` (L206), `#guidesOpenTrailsBtn` (L213), `#guideTabPassport` (L216), `#guideTabStories` (L217), `#guideTabPhotos` (L218), `#guidePassportSection` (L220), `#guidePassport` (L220), `#guideStories` (L221), `#guideStoryGrid` (L223), `#guidePhotoSection` (L225), `#dishPhotoCountBadge` (L231), `#guidePhotoAuthGate` (L233), `#guidePhotoFormWrap` (L234), `#dishPhotoVendor` (L237), `#dishPhotoCaption` (L238), `#dishPhotoFile` (L240), `#dishPhotoProgress` (L241), `#dishPhotoSave` (L242), `#dishPhotoMessage` (L246), `#dishPhotoGrid` (L247), `#smartScreen` (L251), `#smartBody` (L263), `#smartMessage` (L264), `#pagerScreen` (L267), `#pagerRealEntry` (L280), `#pagerCode` (L283), `#pagerMessage` (L286), `#pagerLiveStatus` (L287), `#pagerDisplay` (L289), `#favoritesScreen` (L299), `#nearbyAlertToggle` (L302), `#nearbyAlertMeta` (L302), `#nearbyAlertRadius` (L303), `#favoritesFeedback` (L305), `#favoriteGrid` (L306), `#bookingsScreen` (L309), `#bookingsFeedback` (L311), `#bookingList` (L312), `#ownerScreen` (L315), `#vopsSingleBusinessBadge` (L321), `#ownerTruckSelect` (L322), `#ownerLogo` (L327), `#vopsIdentityKicker` (L329), `#ownerTitle` (L330), `#ownerSubtitle` (L331), `#ownerStatusPill` (L335), `#ownerModeBanner` (L340), `#ownerFeedback` (L341), `#vendorOpsTabs` (L343), `#vopsTabBtnToday` (L344), `#vopsTabBtnSchedule` (L347), `#vopsTabBtnCustomers` (L350), `#vopsCustomersBadge` (L352), `#vopsTabBtnBusiness` (L354), `#vopsPanelToday` (L360), `#vopsSyncBanner` (L361), `#vopsTodayServiceCard` (L363), `#vopsTodayDateLabel` (L365), `#vopsLiveStateBadge` (L366), `#vopsTodayHeadline` (L368), `#vopsTodayLead` (L369), `#vopsActiveDetails` (L370), `#vopsPrimaryActionArea` (L371), `#vopsPrimaryCheckinBtn` (L372), `#vopsLiveControlsArea` (L374), `#vopsTodayHoursCard` (L378), `#vopsTodayHoursValue` (L382), `#vopsEditTodayHoursBtn` (L384), `#vopsTodayHoursSub` (L386), `#vopsShortcutPager` (L392), `#vopsShortcutPagerMeta` (L396), `#vopsShortcutInquiries` (L399), `#vopsShortcutInquiriesMeta` (L403), `#vopsListingPreviewCard` (L410), `#vopsOpenFullPreviewBtn` (L416), `#vopsCanonicalCardMount` (L419), `#vopsLegacyLocationDisclosure` (L422), `#ownerPinEmoji` (L427), `#ownerLocation` (L428), `#ownerLat` (L430), `#ownerLng` (L431), `#ownerLocationTtl` (L433), `#ownerUpdateLocationBtn` (L434), `#ownerLocationMsg` (L435), `#vopsPanelSchedule` (L441), `#vopsDatedScheduleCard` (L443), `#vopsScheduleSavedChips` (L447), `#ownerScheduleDate` (L448), `#vopsScheduleLocation` (L449), `#ownerScheduleWeekday` (L450), `#ownerOpensAt` (L450), `#ownerClosesAt` (L450), `#ownerIsOpen` (L451), `#vopsScheduleBlockCatering` (L452), `#ownerSaveScheduleBtn` (L453), `#ownerScheduleMsg` (L454), `#ownerScheduleList` (L455), `#vopsSavedLocationsCard` (L458), `#vopsAddSavedSpotToggleBtn` (L464), `#vopsSavedSpotForm` (L467), `#vopsSavedSpotEditId` (L468), `#vopsSavedSpotLabel` (L469), `#vopsSavedSpotAddress` (L470), `#vopsSavedSpotNote` (L471), `#vopsSavedSpotOpens` (L473), `#vopsSavedSpotCloses` (L474), `#vopsSavedSpotLat` (L479), `#vopsSavedSpotLng` (L480), `#vopsSavedSpotMsg` (L484), `#vopsSavedSpotSaveBtn` (L486), `#vopsSavedSpotsList` (L490), `#vopsWeeklyHoursCard` (L493), `#vopsCopyMonWeekdaysBtn` (L499), `#vopsWeeklyHoursRows` (L502), `#vopsWeeklyHoursMsg` (L503), `#vopsSaveWeeklyHoursBtn` (L505), `#vopsCateringAvailabilityCard` (L509), `#vopsCateringStatusLabel` (L515), `#vopsCateringStatusSub` (L516), `#vopsCateringGlobalToggle` (L518), `#vopsCateringMsg` (L520), `#vopsPanelCustomers` (L526), `#vopsPagerOwnerCard` (L528), `#kitchenPanel` (L537), `#pagerCreateForm` (L538), `#vopsPagerVendorField` (L540), `#pagerVendor` (L540), `#pagerTicket` (L541), `#pagerCreateButton` (L543), `#kitchenMessage` (L545), `#kitchenQueue` (L546), `#vopsInquiriesCard` (L554), `#ownerRequestCount` (L558), `#statTotalRequests` (L567), `#statPendingRequests` (L568), `#statAcceptedRequests` (L569), `#vopsStaffInquiryNotice` (L571), `#ownerRequests` (L572), `#vopsCustomersMarketingHost` (L575), `#ownerMarketingCard` (L576), `#ownerMarketingPanel` (L584), `#vopsPanelBusiness` (L591), `#vopsBusinessGrid` (L592), `#vopsBusinessProfileCard` (L593), `#vopsBusinessSummary` (L596), `#ownerEditProfileBtn` (L597), `#ownerEditProfileSub` (L597), `#ownerPhotoGrid` (L606), `#ownerPhotoMsg` (L611), `#ownerModerationCard` (L614), `#communityModeration` (L619), `#welcomeScreen` (L626), `#welcomeHeading` (L630), `#welcomeCustomerBtn` (L633), `#welcomeVendorBtn` (L641), `#welcomeRememberChoice` (L651), `#welcomeJustBrowseBtn` (L658), `#welcomeSignInLink` (L659), `#welcomeFeedbackMsg` (L661), `#vendorIntroScreen` (L666), `#viBackToBrowseBtn` (L669), `#viRememberedBadge` (L670), `#viForgetPrefBtn` (L672), `#vendorIntroHeading` (L677), `#viCapabilitiesList` (L679), `#viOnboardingPausedNotice` (L688), `#viListingPickerWrap` (L689), `#viListingSearch` (L692), `#viListingSelect` (L693), `#viClaimBusinessBtn` (L699), `#viAddBusinessBtn` (L700), `#viManageSignInLink` (L703), `#viJustExploreBtn` (L704), `#profileScreen` (L710), `#customerProfileRoot` (L711), `#detailModal` (L724), `#detailContent` (L724), `#bookingModal` (L725), `#bookingModalTitle` (L726), `#bookingTruckLabel` (L726), `#bookingAuthNotice` (L728), `#bookingTruck` (L729), `#eventType` (L734), `#eventDate` (L735), `#guestCount` (L735), `#eventLocation` (L736), `#eventNote` (L736), `#bookingError` (L737), `#bookingSubmitBtn` (L738), `#ownerProfileModal` (L740), `#ownerProfileModalTitle` (L741), `#ownerProfileName` (L742), `#ownerProfileCuisine` (L743), `#ownerProfileBio` (L744), `#ownerAcceptingBookings` (L745), `#ownerProfileError` (L746), `#ownerProfileSaveBtn` (L747), `#distanceModal` (L749), `#distanceModalTitle` (L749), `#distanceRange` (L749), `#rangeValue` (L749), `#areaModal` (L750), `#areaModalTitle` (L750), `#areaUseLocationBtn` (L750), `#areaAllSonomaBtn` (L750), `#vendorCheckinModal` (L751), `#vopsCheckinForm` (L752), `#vopsCheckinEyebrow` (L755), `#vopsCheckinModalTitle` (L756), `#vopsCheckinSubtitle` (L757), `#vopsQuickSpotPickers` (L761), `#vopsUseGpsBtn` (L762), `#vopsGpsStatusMsg` (L763), `#vopsCheckinLocation` (L766), `#vopsCoordConfirmBar` (L768), `#vopsCheckinMapWrap` (L769), `#vopsCheckinMiniMap` (L770), `#vopsHoursProvenanceNote` (L778), `#vopsModeServingNow` (L781), `#vopsModeOpeningLater` (L782), `#vopsCheckinOpens` (L785), `#vopsCheckinCloses` (L786), `#vopsExpirySummaryText` (L793), `#vopsRememberSection` (L796), `#vopsCheckinRemember` (L799), `#vopsRememberLabelWrap` (L801), `#vopsCheckinSaveLabel` (L803), `#vopsCheckinOptionalDetails` (L808), `#vopsCheckinNote` (L812), `#vopsCheckinPlaceSearch` (L821), `#vopsSpotSearchResults` (L823), `#vopsCheckinExpiryMode` (L826), `#vopsAdvancedCoordsDetails` (L835), `#vopsCheckinLat` (L838), `#vopsCheckinLng` (L839), `#vopsCheckinError` (L846), `#vopsPublishCheckinBtn` (L847), `#vendorHoursModal` (L852), `#vopsHoursModalTitle` (L856), `#vopsQuickOpens` (L859), `#vopsQuickCloses` (L860), `#vopsQuickHoursError` (L866), `#vopsSaveQuickHoursBtn` (L867), `#vendorEndServiceModal` (L871), `#vopsEndModalTitle` (L875), `#vopsEndServiceError` (L877), `#vopsConfirmEndServiceBtn` (L879), `#toast` (L885)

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
| `localStorage` | `truckly_bookings` | `removeItem` | `public/app.js:L2091`, `public/app.js:L2159`, `public/auth-client.js:L24` |
| `localStorage` | `truckly_catalog` | `removeItem` | `public/app.js:L424` |
| `localStorage` | `truckly_catalog_v2` | `safeJSON, setItem` | `public/app.js:L425`, `public/app.js:L996` |
| `localStorage` | `truckly_favs` | `removeItem, safeJSON, safeStorageSet` | `public/app.js:L2002`, `public/app.js:L2008`, `public/app.js:L2088`, `public/app.js:L2160` |
| `localStorage` | `truckly_favs_scope` | `getItem, removeItem, safeStorageSet` | `public/app.js:L1979`, `public/app.js:L2003`, `public/app.js:L2009`, `public/app.js:L2086` |
| `localStorage` | `truckly_guide_passport_v1` | `getItem, removeItem, setItem` | `public/exploration-client.js:L644`, `public/exploration-client.js:L695`, `public/exploration-client.js:L697` |
| `localStorage` | `truckly_notify` | `removeItem, safeJSON, safeStorageSet, setItem` | `public/app.js:L2162`, `public/app.js:L2429`, `public/app.js:L2451`, `public/app.js:L2485` |
| `localStorage` | `truckly_owner_profile` | `removeItem, safeJSON, safeStorageSet` | `public/app.js:L2164`, `public/app.js:L3276`, `public/app.js:L4101`, `public/auth-client.js:L29` |
| `localStorage` | `truckly_owner_schedule` | `removeItem, safeJSON, safeStorageSet` | `public/app.js:L2165`, `public/app.js:L3284`, `public/app.js:L3994`, `public/auth-client.js:L30` |
| `localStorage` | `truckly_owner_truck_id` | `getItem, removeItem, setItem` | `public/app.js:L2163`, `public/app.js:L3269`, `public/app.js:L3472`, `public/auth-client.js:L28` |
| `localStorage` | `truckly_pager_subs_v1` | `getItem, setItem` | `public/pager.js:L21`, `public/pager.js:L42` |
| `sessionStorage` | `biteshark_admin_viewpoint_v1` | `getItem, removeItem, setItem` | `public/admin.js:L319`, `public/admin.js:L320`, `public/auth-client.js:L23`, `public/role-experience.js:L1207` |
| `sessionStorage` | `biteshark_pending_invite_v1` | `getItem, removeItem, setItem` | `public/admin.js:L5123`, `public/role-experience.js:L100`, `public/role-experience.js:L92`, `public/role-experience.js:L96` |
| `sessionStorage` | `bs_support_draft_v1` | `getItem, removeItem, setItem` | `public/admin.js:L5122`, `public/auth-client.js:L22`, `public/role-experience.js:L106`, `public/role-experience.js:L109` |

## CSS Stylesheets, Custom Properties & Responsive Breakpoints (23)

| Stylesheet | Custom Properties Defined | Media Queries | `!important` Declarations |
|---|---:|---:|---:|
| [public/admin-style-guide.css](../../../public/admin-style-guide.css) | 0 | 2 | 2 |
| [public/admin.css](../../../public/admin.css) | 18 | 5 | 13 |
| [public/characters.css](../../../public/characters.css) | 0 | 3 | 1 |
| [public/coffee-club.css](../../../public/coffee-club.css) | 0 | 2 | 0 |
| [public/color-calm.css](../../../public/color-calm.css) | 18 | 4 | 7 |
| [public/community.css](../../../public/community.css) | 0 | 3 | 1 |
| [public/customer-profile.css](../../../public/customer-profile.css) | 0 | 2 | 2 |
| [public/guide-passport.css](../../../public/guide-passport.css) | 2 | 4 | 2 |
| [public/layout-polish.css](../../../public/layout-polish.css) | 5 | 3 | 0 |
| [public/local-guides.css](../../../public/local-guides.css) | 4 | 4 | 2 |
| [public/map-cards.css](../../../public/map-cards.css) | 0 | 1 | 1 |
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
