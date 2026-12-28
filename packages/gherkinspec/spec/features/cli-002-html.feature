Feature: CLI: gherkinspec html

`gherkinspec html` writes an html manual in a folder with an `index.html`.
The `html` setting in the spec's config says which folder, or `--out`.

  Background:
    Given the following feature:
    ```gherkin
    Feature: Example
      Scenario: Example
        When I do something
    ```

  Rule: Creating the manual

    The manual is written into the folder the `html` setting names, from the
    spec's file, or the folder it's given; with neither, it isn't written. It's
    written into an empty folder, or over a manual gherkinspec wrote.

    @api
    Scenario: Creating the manual
      Given the "html" config is "docs/manual"
      When the manual is written
      Then the file "docs/manual/index.html" should contain:
        ```html
        <!DOCTYPE html>
        ```

    @cli
    Scenario: ...with `gherkinspec html`
      Given the "html" config is "manual"
      When I run "gherkinspec html"
      Then I should see "Wrote manual/index.html"

    @cli
    Scenario: ...or into the folder it's given
      When I run "gherkinspec html --out docs/manual"
      Then I should see "Wrote docs/manual/index.html"

    @cli
    Scenario: ...but not without a folder
      When I run "gherkinspec html"
      Then the command should fail
      And I should see "✗ No manual folder"

    @api
    Scenario: The folder must be empty
      Given the "manual/notes.md" file
      When the manual is written
      Then the spec should have a "Not a manual" error
      And the file "manual/index.html" should not exist

    @api
    Scenario: ...or contain a previous version of the manual
      When the manual is written
      And the manual is written
      Then the spec should parse

    @cli
    Scenario: ...or it is a "Not a manual" error
      Given the "html" config is "manual"
      And the "manual/notes.md" file
      When I run "gherkinspec html"
      Then the command should fail
      And I should see "✗ Not a manual: manual isn't empty"

  Rule: Showing the spec's images and files

    The manual shows them where they are, so an image that changes shows when
    the page is reloaded. A description's paths are from its feature file (see
    Descriptions: Assets), and the README's from the README; each is changed to
    be from the manual's folder.

    @api
    Scenario: Showing the spec's images and files
      Given the "example.png" file
      And an "Example" scenario with the following description text:
        ```
        Image: example.png
        ```
      When the manual is written
      Then the file "manual/index.html" should contain:
        ```html
        src="../example.png"
        ```

    @api
    Scenario: ...and the README's images and links
      Given the "logo.png" file
      And the README:
        ```md
        # Example

        ![The logo](logo.png)
        ```
      When the manual is written
      Then the file "manual/index.html" should contain:
        ```html
        src="../logo.png"
        ```

  Rule: Copying assets into the manual

    With `--copy-assets`, each image and file the descriptions name is copied
    into the folder, and shown from there, so the manual is self-contained: the
    folder can be published by itself. Links to web pages are not copied.

    @api
    Scenario: Copying assets into the manual
      Given the "example.png" file
      And an "Example" scenario with the following description text:
        ```
        Image: example.png
        ```
      When the manual is written with its assets copied
      Then the file "manual/assets/example.png" should exist
      And the file "manual/index.html" should contain:
        ```html
        src="assets/example.png"
        ```

    @cli
    Scenario: ...with `--copy-assets`
      Given the "example.png" file
      And an "Example" scenario with the following description text:
        ```
        Image: example.png
        ```
      When I run "gherkinspec html --out manual --copy-assets"
      Then the file "manual/assets/example.png" should exist

    @api
    Scenario: Files in the README are included
      Given the "logo.png" file
      And the README:
        ```md
        # Example

        ![The logo](logo.png)
        ```
      When the manual is written with its assets copied
      Then the file "manual/assets/logo.png" should exist

    @api
    Scenario: Files are copied to the `assets` folder
      Given the spec is in a git repository
      And the "../images/example.png" file
      And an "Example" scenario with the following description text:
        ```
        Image: ../images/example.png
        ```
      When the manual is written with its assets copied
      Then the file "manual/assets/images/example.png" should exist

    @api
    Scenario: Each file is copied only once
      Given the "example.png" file
      And an "Example" scenario with the following description text:
        ```
        Image: example.png
        ```
      And an "Another" scenario with the following description text:
        ```
        Image: example.png
        ```
      When the manual is written with its assets copied
      Then the folder "manual/assets" should have 1 file
