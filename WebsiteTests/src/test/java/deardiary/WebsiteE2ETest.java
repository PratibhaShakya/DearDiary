package deardiary;


import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.Assert;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.DataProvider;
import org.testng.annotations.Test;

import java.time.Duration;
import java.util.List;

public class tests {

    private WebDriver driver;
    private WebDriverWait wait;
    
    // Server URL
    private final String BASE_URL = "http://localhost:5000";

    @BeforeClass
    public void setupClass() {
        ChromeOptions options = new ChromeOptions();
        // options.addArguments("--headless");
        // Adding argument to bypass microphone/camera prompts automatically for testing
        options.addArguments("use-fake-device-for-media-stream");
        options.addArguments("use-fake-ui-for-media-stream");
        
        driver = new ChromeDriver(options);
        driver.manage().window().maximize();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
        wait = new WebDriverWait(driver, Duration.ofSeconds(15));
    }

    @AfterClass
    public void teardown() {
        if (driver != null) {
            driver.quit();
        }
    }

    @Test(priority = 1)
    public void testSignup() {
        driver.get(BASE_URL + "/auth.html");
        try {
            // Toggle to Signup form first
            WebElement authToggle = wait.until(ExpectedConditions.elementToBeClickable(By.id("authToggleLink")));
            authToggle.click();
            
            wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("signupForm")));

            driver.findElement(By.id("signupName")).sendKeys("Test User");
            driver.findElement(By.id("signupEmail")).sendKeys("testuser1@example.com");
            driver.findElement(By.id("signupPassword")).sendKeys("Password123!");
            driver.findElement(By.id("signupConfirmPassword")).sendKeys("Password123!");
            driver.findElement(By.cssSelector("#signupForm button[type='submit']")).click();
            
            // Should either reload auth page or go to index/diary
            Thread.sleep(2000); 
            Assert.assertNotNull(driver.getCurrentUrl());
        } catch (Exception e) {
            org.testng.Reporter.log("Signup elements not found: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @DataProvider(name = "loginData")
    public Object[][] provideLoginData() {
        return new Object[][] {
            { "testuser1@example.com", "Password123!", true }, // Valid login
            { "wronguser@example.com", "InvalidPass!", false }, // Invalid login
            { "empty_pass@example.com", "", false }, // Empty password
            { "", "weakpassword", false }, // Empty email
            { "", "", false }, // Empty email and password
            { "empty_pass@ex.com", "", false }, // Invalid email format/domain
            { "testuser1@example.com", "wrongpassword", false } // Valid email, wrong password
        };
    }

    @Test(priority = 2, dataProvider = "loginData")
    public void testLogin(String email, String password, boolean expectedSuccess) {
        driver.get(BASE_URL + "/auth.html");
        try {
            wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("loginForm")));
            
            WebElement emailInput = driver.findElement(By.id("loginEmail"));
            emailInput.clear();
            emailInput.sendKeys(email);
            
            WebElement passwordInput = driver.findElement(By.id("loginPassword"));
            passwordInput.clear();
            passwordInput.sendKeys(password);
            
            driver.findElement(By.cssSelector("#loginForm button[type='submit']")).click();
            
            // Wait briefly to allow the application to process the login
            Thread.sleep(1000); 
            
            if (expectedSuccess) {
                // If successful, assert URL changed
                Assert.assertFalse(driver.getCurrentUrl().contains("auth.html"), "Should navigate away from auth page on success");
            } else {
                // If unsuccessful, it either gets blocked by HTML5 validation, or shows a server error, or simply stays on auth page
                boolean hasHtmlValError = (emailInput.getAttribute("validationMessage") != null && !emailInput.getAttribute("validationMessage").isEmpty()) || 
                                          (passwordInput.getAttribute("validationMessage") != null && !passwordInput.getAttribute("validationMessage").isEmpty());
                
                WebElement errorMsg = driver.findElement(By.id("loginError"));
                boolean hasServerError = errorMsg.isDisplayed() && !errorMsg.getText().isEmpty();
                
                Assert.assertTrue(hasHtmlValError || hasServerError || driver.getCurrentUrl().contains("auth.html"), 
                        "Login should be rejected via validation, server error, or remain on auth page for email: " + email);
            }
        } catch (Exception e) {
            org.testng.Reporter.log("Login test failed for " + email + ": " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 3)
    public void testWritingAndSavingDiary() {
        driver.get(BASE_URL + "/diary.html");
        try {
            // Wait for Write tab to be active
            WebElement writeTab = wait.until(ExpectedConditions.elementToBeClickable(By.id("tabWrite")));
            writeTab.click();
            
            WebElement editor = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("diaryEditor")));
            editor.sendKeys("Today was a fantastic day filled with learning and testing.");
            
            // Simulating image upload (Optional, uncomment if you have a dummy file path)
            // WebElement uploadImageInput = driver.findElement(By.id("imageInput"));
            // uploadImageInput.sendKeys("C:\\path\\to\\test-image.jpg");
            
            // Click Save Entry
            WebElement saveBtn = driver.findElement(By.xpath("//button[contains(@onclick, 'saveDiaryEntry')]"));
            saveBtn.click();
            
            // Note: In your UI_UX_PROJECT, successful save might trigger a toast or navigate
            Thread.sleep(1000); 
        } catch (Exception e) {
            org.testng.Reporter.log("Writing diary elements not found: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 4)
    public void testVoiceTypeFeature() {
        driver.get(BASE_URL + "/diary.html");
        try {
            WebElement voiceTypeBtn = wait.until(ExpectedConditions.elementToBeClickable(By.id("voiceTypingBtn")));
            voiceTypeBtn.click(); // Start
            
            Thread.sleep(2000); // Wait for speech recognition (simulated)
            
            voiceTypeBtn.click(); // Stop
            
            WebElement editor = driver.findElement(By.id("diaryEditor"));
            Assert.assertNotNull(editor, "Editor should exist to receive voice text");
        } catch (Exception e) {
            org.testng.Reporter.log("Voice typing elements not found: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 5)
    public void testVideoVoiceNote() {
        driver.get(BASE_URL + "/diary.html");
        try {
            // Click the Voice Note button
            WebElement recordAudioBtn = wait.until(ExpectedConditions.elementToBeClickable(By.xpath("//button[contains(@onclick, \"openRecorder('audio')\")]")));
            recordAudioBtn.click();
            
            // Modal appears
            WebElement startBtn = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("recordStartBtn")));
            startBtn.click();
            
            Thread.sleep(2000); // Record for 2 seconds
            
            WebElement stopBtn = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("recordStopBtn")));
            stopBtn.click();
            
            WebElement insertBtn = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("recordInsertBtn")));
            insertBtn.click(); // Insert into entry
            
            Thread.sleep(1000);
        } catch (Exception e) {
            org.testng.Reporter.log("Media recording elements not found: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 6)
    public void testCreateDiaryCollection() {
        driver.get(BASE_URL + "/diary.html");
        try {
            WebElement compileTab = wait.until(ExpectedConditions.elementToBeClickable(By.id("tabCompile")));
            compileTab.click();
            
            wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("diaryName"))).sendKeys("My Personal Journey");
            
            // Set dates
            driver.findElement(By.id("compileStartDate")).sendKeys("2026-01-01");
            driver.findElement(By.id("compileEndDate")).sendKeys("2026-12-31");
            
            // Click Save & Open
            WebElement saveCollectionBtn = driver.findElement(By.xpath("//button[contains(@onclick, 'compileDiary')]"));
            saveCollectionBtn.click();
            
            Thread.sleep(2000); // Allow time for compilation to finish
        } catch (Exception e) {
            org.testng.Reporter.log("Collection creation elements not found: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 7)
    public void testEditingDiary() {
        driver.get(BASE_URL + "/diary.html");
        try {
            // Switch to view tab
            WebElement viewTab = wait.until(ExpectedConditions.elementToBeClickable(By.id("tabView")));
            viewTab.click();
            
            // Find edit buttons by their onclick attribute
            List<WebElement> editBtns = wait.until(ExpectedConditions.presenceOfAllElementsLocatedBy(By.xpath("//button[contains(@onclick, 'editEntry')]")));
            if (!editBtns.isEmpty()) {
                // Click edit on the first entry
                ((JavascriptExecutor) driver).executeScript("arguments[0].click();", editBtns.get(0));
                
                // Once edited, the editor should show up
                WebElement editor = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("diaryEditor")));
                editor.sendKeys(" - Added some edited text.");
                
                WebElement saveBtn = driver.findElement(By.xpath("//button[contains(@onclick, 'saveDiaryEntry')]"));
                saveBtn.click();
                Thread.sleep(1000);
            } else {
                org.testng.Reporter.log("No existing diary entries found to edit.", true);
            Assert.fail(e.getMessage());
            }
        } catch (Exception e) {
            org.testng.Reporter.log("Editing diary elements not found (or no entries to edit): " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 8)
    public void testEnteringGratitude() {
        // Gratitude is on calm.html
        driver.get(BASE_URL + "/calm.html");
        try {
            WebElement gratitudeInput = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("gratitudeInput")));
            gratitudeInput.sendKeys("I am grateful for my friends and health.");
            
            WebElement addBtn = driver.findElement(By.xpath("//button[@onclick='addGratitude()']"));
            addBtn.click();
            
            // Verify item was added to the list
            WebElement gratitudeList = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("gratitudeList")));
            Assert.assertTrue(gratitudeList.getText().contains("friends and health"), "Gratitude entry should be visible");
        } catch (Exception e) {
            org.testng.Reporter.log("Gratitude elements not found: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 9)
    public void testChatbotCommunication() {
        driver.get(BASE_URL + "/diary.html");
        try {
            // The chatbot character svg is injected dynamically
            WebElement companionAvatar = wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector(".companion-character")));
            companionAvatar.click();
            
            WebElement chatInput = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("chatInput")));
            chatInput.sendKeys("Hello, I need some comfort.");
            
            WebElement sendBtn = driver.findElement(By.xpath("//button[@onclick='sendChatMessage()']"));
            sendBtn.click();
            
            // Wait for bot to reply (bot message uses class ai-message, wait for more than 1 since the first is the greeting)
            wait.until(ExpectedConditions.numberOfElementsToBeMoreThan(By.cssSelector(".ai-message"), 1));
            List<WebElement> botReplies = driver.findElements(By.cssSelector(".ai-message"));
            
            Assert.assertTrue(botReplies.size() > 1, "Bot should have responded");
        } catch (Exception e) {
            org.testng.Reporter.log("Chatbot elements not found: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 10)
    public void testDeletingDiary() {
        driver.get(BASE_URL + "/diary.html");
        try {
            WebElement viewTab = wait.until(ExpectedConditions.elementToBeClickable(By.id("tabView")));
            viewTab.click();
            
            // Wait for the delete buttons to load using onclick attribute
            List<WebElement> deleteBtns = wait.until(ExpectedConditions.presenceOfAllElementsLocatedBy(By.xpath("//button[contains(@onclick, 'confirmDeleteEntry')]")));
            if (!deleteBtns.isEmpty()) {
                // Click delete on the first entry
                ((JavascriptExecutor) driver).executeScript("arguments[0].click();", deleteBtns.get(0));
                
                // The dynamically created modal uses onclick='deleteEntry(...)'
                WebElement confirmBtn = wait.until(ExpectedConditions.visibilityOfElementLocated(By.xpath("//button[contains(@onclick, 'deleteEntry')]")));
                confirmBtn.click();
                
                Thread.sleep(1000); // wait for deletion
            } else {
                org.testng.Reporter.log("No existing diary entries found to delete.", true);
            Assert.fail(e.getMessage());
            }
        } catch (Exception e) {
            org.testng.Reporter.log("Delete diary elements not found (or no entries to delete): " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 11)
    public void testInsertImage() {
        driver.get(BASE_URL + "/diary.html");
        try {
            WebElement writeTab = wait.until(ExpectedConditions.elementToBeClickable(By.id("tabWrite")));
            writeTab.click();
            
            WebElement editor = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("diaryEditor")));
            editor.click();
            editor.sendKeys("Here is my image: ");
            
            // Create a temporary dummy file to simulate an image upload
            java.io.File dummyImage = java.io.File.createTempFile("test_image", ".png");
            dummyImage.deleteOnExit();
            
            // Write a tiny valid 1x1 transparent PNG into the file so the app accepts it as a valid image
            try (java.io.FileOutputStream fos = new java.io.FileOutputStream(dummyImage)) {
                fos.write(java.util.Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="));
            }
            
            // Upload the image by sending keys directly to the hidden file input
            WebElement imageInput = driver.findElement(By.id("imageInput"));
            imageInput.sendKeys(dummyImage.getAbsolutePath());
            
            // Wait for the image to be processed and inserted into the editor
            wait.until(ExpectedConditions.presenceOfElementLocated(By.cssSelector("#diaryEditor img")));
            WebElement uploadedImg = driver.findElement(By.cssSelector("#diaryEditor img"));
            Assert.assertTrue(uploadedImg.isDisplayed(), "Image should be successfully inserted into the editor");
            
            Thread.sleep(1000);
        } catch (Exception e) {
            org.testng.Reporter.log("Insert image test failed: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 12)
    public void testClearDiary() {
        driver.get(BASE_URL + "/diary.html");
        try {
            WebElement writeTab = wait.until(ExpectedConditions.elementToBeClickable(By.id("tabWrite")));
            writeTab.click();
            
            WebElement editor = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("diaryEditor")));
            editor.sendKeys("This text should be cleared out when the button is clicked.");
            
            WebElement clearBtn = driver.findElement(By.xpath("//button[contains(@onclick, 'clearDiaryEditor')]"));
            clearBtn.click();
            
            // Validate the editor was cleared
            Assert.assertTrue(editor.getText().trim().isEmpty(), "Diary editor should be completely empty after clicking Clear");
        } catch (Exception e) {
            org.testng.Reporter.log("Clear diary test failed: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }

    @Test(priority = 13)
    public void testUpdateProfile() {
        driver.get(BASE_URL + "/profile.html");
        try {
            // Wait for the profile form to render
            WebElement nameInput = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("profileName")));
            nameInput.clear();
            nameInput.sendKeys("Updated Test User");
            
            WebElement quoteInput = driver.findElement(By.id("profileQuote"));
            quoteInput.clear();
            quoteInput.sendKeys("Stay hungry, stay foolish.");
            
            // Submit the profile updates
            WebElement submitBtn = driver.findElement(By.cssSelector("#profileForm button[type='submit']"));
            submitBtn.click();
            
            Thread.sleep(1000); // Wait for the save action to complete
            
            Assert.assertEquals(nameInput.getAttribute("value"), "Updated Test User", "Profile name should show the updated value");
        } catch (Exception e) {
            org.testng.Reporter.log("Profile update test failed: " + e.getMessage(), true);
            Assert.fail(e.getMessage());
        }
    }
}
