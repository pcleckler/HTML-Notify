class HtmlNotifyBuiltInFieldTypeIds {
    static [string]$Text  = "text"
    static [string]$Image = "image"
    static [string]$Date  = "date"
}

class HtmlNotifyField {
    [string]$Name          = ""
    [string]$Value         = ""
    [string]$OriginalValue = ""
    [string]$Type          = [HtmlNotifyBuiltInFieldTypeIds]::Text

    HtmlNotifyField(
        [string]$name,
        [string]$value
    ) {
        $this.Initialize($name, $value, [HtmlNotifyBuiltInFieldTypeIds]::Text)
    }

    HtmlNotifyField(
        [string]$name,
        [string]$value,
        [string]$type = [HtmlNotifyBuiltInFieldTypeIds]::Text
    ) {
        $this.Initialize($name, $value, $type)
    }

    hidden [void] Initialize(
        [string]$name,
        [string]$value,
        [string]$type = [HtmlNotifyBuiltInFieldTypeIds]::Text
    ) {
        $this.Name          = $name
        $this.Value         = $value
        $this.OriginalValue = $value
        $this.Type          = $type
    }
}

class HtmlNotifyBadge {
    [string]$Id = ""
    [bool]  $IsRemoved = $false
    [bool]  $IsRounded = $false

    [HtmlNotifyField]$ImageUrl = $null
    [HtmlNotifyField]$LinkUrl  = $null
    [HtmlNotifyField]$Text     = $null
    [HtmlNotifyField]$ToolTip  = $null

    HtmlNotifyBadge([string]$imageUrl) {
        $this.Initialize($imageUrl, "", "", "")
    }

    HtmlNotifyBadge([string]$imageUrl, [string]$linkUrl) {
        $this.Initialize($imageUrl, $linkUrl, "", "")
    }

    HtmlNotifyBadge([string]$imageUrl, [string]$linkUrl, [string]$text) {
        $this.Initialize($imageUrl, $linkUrl, $text, "")
    }

    HtmlNotifyBadge([string]$imageUrl, [string]$linkUrl, [string]$text, [string]$toolTip) {
        $this.Initialize($imageUrl, $linkUrl, $text, $toolTip)
    }

    hidden [void] Initialize([string]$imageUrl, [string]$linkUrl, [string]$text, [string]$toolTip) {
        $this.ImageUrl = [HtmlNotifyField]::new("ImageUrl", $imageUrl)
        $this.LinkUrl  = [HtmlNotifyField]::new("LinkUrl", $linkUrl)
        $this.Text     = [HtmlNotifyField]::new("Text", $text)
        $this.ToolTip  = [HtmlNotifyField]::new("ToolTip", $toolTip)
    }
}

class HtmlNotifyChecklistItem {

    [bool]  $Checked = $false
    [string]$Name    = ""

    HtmlNotifyChecklistItem([string]$name) {
        $this.Name = $name
    }
}

class HtmlNotifyChecklistItemRef {

    [string]$NoticeId = ""

    [HtmlNotifyChecklistItem]$ChecklistItem = $null

    HtmlNotifyChecklistItemRef([string]$noticeId, [HtmlNotifyChecklistItem]$checklistItem) {
        $this.NoticeId      = $noticeId
        $this.ChecklistItem = $checklistItem
    }

    Post() {
        $this | ConvertTo-Json -Depth 100 | Out-File -FilePath "$Env:HtmlNotifyMessageQueue\$([GUID]::NewGuid()).json"
    }
}

class HtmlNotifyNotice {

    [HtmlNotifyField]$Title       = [HtmlNotifyField]::new("Title", "")
    [HtmlNotifyField]$Description = [HtmlNotifyField]::new("Description", "")
    [HtmlNotifyField]$Generated   = [HtmlNotifyField]::new("Generated", "$(Get-Date -Format "O")", [HtmlNotifyBuiltInFieldTypeIds]::Date)    
    [HtmlNotifyField]$LinkUrl     = [HtmlNotifyField]::new("LinkUrl", "")

    [string]$Id = [GUID]::NewGuid().ToString()
    [string]$GroupId = "General"
    [string]$StackId = ""

    [bool]  $IsRead = $false
    
    [HtmlNotifyField[]]$Fields = @()
    [HtmlNotifyBadge[]]$Badges = @()

    [HtmlNotifyChecklistItem[]]$ChecklistItems = @()

    Post() {

        $this.Generated.Value = "$(Get-Date -Format "O")"

        $this | ConvertTo-Json -Depth 100 | Out-File -FilePath "$Env:HtmlNotifyMessageQueue\$([GUID]::NewGuid()).json"
    }
}